import express from "express";
import db from "../config/database.js";

const router = express.Router();

const METODE = ["Cash", "QRIS"];

class InputError extends Error {}

export const buatKode = async (conn, tanggal) => {
  const prefix = `GRM-${tanggal.replaceAll("-", "")}-`;
  const [rows] = await conn.query(
    `SELECT kode_grooming FROM grooming
     WHERE kode_grooming LIKE ?
     ORDER BY kode_grooming DESC LIMIT 1 FOR UPDATE`,
    [prefix + "%"],
  );
  const urut = rows.length ? Number(rows[0].kode_grooming.slice(-3)) + 1 : 1;
  return prefix + String(urut).padStart(3, "0");
};

// READ semua
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        g.kode_grooming,
        DATE_FORMAT(g.tanggal, '%Y-%m-%d') AS tanggal,
        p.namapelanggan,
        (SELECT GROUP_CONCAT(d.jenis_layanan ORDER BY d.id SEPARATOR ', ')
         FROM detail_grooming d
         WHERE d.grooming_id = g.kode_grooming) AS layanan,
        g.total,
        g.metode_pembayaran,
        g.status_pembayaran,
        g.status,
        g.dilihat_admin
      FROM grooming g
      LEFT JOIN pelanggan p ON p.idpelanggan = g.pelanggan_id
      ORDER BY g.tanggal DESC, g.kode_grooming DESC
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengambil data grooming" });
  }
});

// READ satu (header + detail), sekaligus menandai sudah dilihat admin
router.get("/:kode", async (req, res) => {
  try {
    const [header] = await db.query(
      `SELECT
         g.kode_grooming,
         DATE_FORMAT(g.tanggal, '%Y-%m-%d') AS tanggal,
         g.pelanggan_id, p.namapelanggan, p.no_hp, p.alamat,
         g.total, g.bayar, g.kembalian,
         g.metode_pembayaran, g.bukti_pembayaran,
         g.status_pembayaran, g.status, g.dilihat_admin
       FROM grooming g
       LEFT JOIN pelanggan p ON p.idpelanggan = g.pelanggan_id
       WHERE g.kode_grooming = ?`,
      [req.params.kode],
    );
    if (!header.length)
      return res
        .status(404)
        .json({ success: false, message: "Data grooming tidak ditemukan" });

    if (!header[0].dilihat_admin) {
      await db.query(
        "UPDATE grooming SET dilihat_admin = 1 WHERE kode_grooming = ?",
        [req.params.kode],
      );
    }

    const [detail] = await db.query(
      `SELECT id, jenis_layanan, harga
       FROM detail_grooming
       WHERE grooming_id = ?
       ORDER BY id`,
      [req.params.kode],
    );

    res.json({ success: true, data: { ...header[0], detail } });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengambil detail grooming" });
  }
});

// CREATE (grooming kasir)
router.post("/", async (req, res) => {
  const { pelanggan_id, tanggal, metode_pembayaran, bayar, layanan_ids } =
    req.body;

  if (!METODE.includes(metode_pembayaran))
    return res.status(400).json({
      success: false,
      message: "Pilih metode pembayaran (Cash atau QRIS)",
    });

  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal || ""))
    return res
      .status(400)
      .json({ success: false, message: "Tanggal wajib diisi" });

  if (!Array.isArray(layanan_ids) || layanan_ids.length === 0)
    return res
      .status(400)
      .json({ success: false, message: "Pilih minimal satu layanan" });

  const ids = [...new Set(layanan_ids.map(Number))];
  if (ids.some((id) => !Number.isInteger(id) || id <= 0))
    return res
      .status(400)
      .json({ success: false, message: "Layanan tidak valid" });

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const baris = [];
    let total = 0;

    for (const id of ids) {
      const [l] = await conn.query(
        "SELECT nama_layanan, harga FROM layanan WHERE id_layanan = ?",
        [id],
      );
      if (!l.length) throw new InputError("Layanan tidak ditemukan");

      const nama = l[0].nama_layanan;
      if (!nama) throw new InputError("Ada layanan yang namanya kosong");
      if (nama.length > 100)
        throw new InputError(
          `Nama layanan "${nama.slice(0, 20)}..." lebih dari 100 karakter`,
        );
      if (l[0].harga == null)
        throw new InputError(`Harga layanan ${nama} belum diatur`);

      total += l[0].harga;
      baris.push({ jenis_layanan: nama, harga: l[0].harga });
    }

    let bayarFinal = total;
    if (metode_pembayaran === "Cash") {
      bayarFinal = Number.parseInt(bayar, 10);
      if (!(bayarFinal >= total))
        throw new InputError("Uang bayar kurang dari total");
    }
    const kembalian = bayarFinal - total;

    const kode = await buatKode(conn, tanggal);

    await conn.query(
      `INSERT INTO grooming
         (kode_grooming, pelanggan_id, kasir_id, tanggal, total, bayar,
          kembalian, metode_pembayaran, status_pembayaran, status, dilihat_admin)
       VALUES (?, ?, NULL, ?, ?, ?, ?, ?, 'lunas', 'proses', 1)`,
      [
        kode,
        pelanggan_id || null,
        tanggal,
        total,
        bayarFinal,
        kembalian,
        metode_pembayaran,
      ],
    );

    for (const b of baris) {
      await conn.query(
        `INSERT INTO detail_grooming (grooming_id, jenis_layanan, harga)
         VALUES (?, ?, ?)`,
        [kode, b.jenis_layanan, b.harga],
      );
    }

    await conn.commit();
    res
      .status(201)
      .json({ success: true, message: "Grooming berhasil disimpan", kode });
  } catch (error) {
    await conn.rollback();

    if (error instanceof InputError)
      return res.status(400).json({ success: false, message: error.message });

    if (error.code === "ER_NO_REFERENCED_ROW_2")
      return res
        .status(400)
        .json({ success: false, message: "Pelanggan tidak ditemukan" });

    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal menyimpan grooming" });
  } finally {
    conn.release();
  }
});

// VERIFIKASI pembayaran (menunggu -> lunas)
router.put("/:kode/verifikasi", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT status_pembayaran, status FROM grooming WHERE kode_grooming = ?",
      [req.params.kode],
    );
    if (!rows.length)
      return res
        .status(404)
        .json({ success: false, message: "Data grooming tidak ditemukan" });

    if (rows[0].status_pembayaran === "lunas")
      return res
        .status(400)
        .json({ success: false, message: "Pembayaran sudah lunas" });

    if (rows[0].status === "batal")
      return res
        .status(400)
        .json({ success: false, message: "Grooming sudah dibatalkan" });

    await db.query(
      "UPDATE grooming SET status_pembayaran = 'lunas' WHERE kode_grooming = ?",
      [req.params.kode],
    );

    res.json({ success: true, message: "Pembayaran berhasil diverifikasi" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal memverifikasi pembayaran" });
  }
});

// UPDATE status (proses -> selesai / batal)
router.put("/:kode/status", async (req, res) => {
  try {
    const { status } = req.body;

    if (!["selesai", "batal"].includes(status))
      return res
        .status(400)
        .json({ success: false, message: "Status tidak valid" });

    const [rows] = await db.query(
      "SELECT status_pembayaran, status FROM grooming WHERE kode_grooming = ?",
      [req.params.kode],
    );
    if (!rows.length)
      return res
        .status(404)
        .json({ success: false, message: "Data grooming tidak ditemukan" });

    if (rows[0].status !== "proses")
      return res.status(400).json({
        success: false,
        message: "Status sudah final dan tidak bisa diubah",
      });

    if (status === "selesai" && rows[0].status_pembayaran !== "lunas")
      return res.status(400).json({
        success: false,
        message: "Verifikasi pembayaran terlebih dahulu",
      });

    await db.query("UPDATE grooming SET status = ? WHERE kode_grooming = ?", [
      status,
      req.params.kode,
    ]);

    res.json({ success: true, message: `Status diubah menjadi ${status}` });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengubah status grooming" });
  }
});

export default router;
