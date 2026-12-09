import express from "express";
import db from "../config/database.js";

const router = express.Router();

const buatKode = async (conn, tanggal) => {
  const prefix = `BM-${tanggal.replaceAll("-", "")}-`;
  const [rows] = await conn.query(
    `SELECT kode_barang_masuk FROM barang_masuk
     WHERE kode_barang_masuk LIKE ?
     ORDER BY kode_barang_masuk DESC LIMIT 1 FOR UPDATE`,
    [prefix + "%"],
  );
  const urut = rows.length
    ? Number(rows[0].kode_barang_masuk.slice(-3)) + 1
    : 1;
  return prefix + String(urut).padStart(3, "0");
};

// READ semua
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        bm.kode_barang_masuk,
        DATE_FORMAT(bm.tanggal, '%Y-%m-%d') AS tanggal,
        bm.supplier,
        COUNT(d.id) AS jumlah_item,
        COALESCE(SUM(d.total), 0) AS total
      FROM barang_masuk bm
      LEFT JOIN detail_barang_masuk d ON d.barang_masuk_id = bm.kode_barang_masuk
      GROUP BY bm.kode_barang_masuk
      ORDER BY bm.tanggal DESC, bm.kode_barang_masuk DESC
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengambil data barang masuk" });
  }
});

// READ satu (header + detail)
router.get("/:kode", async (req, res) => {
  try {
    const [header] = await db.query(
      `SELECT kode_barang_masuk,
              DATE_FORMAT(tanggal, '%Y-%m-%d') AS tanggal,
              supplier, petugas_id
       FROM barang_masuk WHERE kode_barang_masuk = ?`,
      [req.params.kode],
    );
    if (!header.length)
      return res
        .status(404)
        .json({ success: false, message: "Data barang masuk tidak ditemukan" });

    const [detail] = await db.query(
      `SELECT d.id, d.produk_id, p.nama_produk, d.harga, d.jumlah,
              d.jumlah_tersisa,
              DATE_FORMAT(d.tanggal_expired, '%Y-%m-%d') AS tanggal_expired,
              d.total
       FROM detail_barang_masuk d
       LEFT JOIN produk p ON p.kode_produk = d.produk_id
       WHERE d.barang_masuk_id = ?
       ORDER BY d.id`,
      [req.params.kode],
    );

    res.json({ success: true, data: { ...header[0], detail } });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengambil detail barang masuk" });
  }
});

// CREATE
router.post("/", async (req, res) => {
  const { tanggal, supplier, petugas_id, items } = req.body;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal || ""))
    return res
      .status(400)
      .json({ success: false, message: "Tanggal wajib diisi" });

  if (!Array.isArray(items) || items.length === 0)
    return res
      .status(400)
      .json({ success: false, message: "Tambahkan minimal satu produk" });

  const hariIni = new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD

  const baris = [];
  for (const it of items) {
    const jumlah = Number.parseInt(it.jumlah, 10);
    const harga = Number.parseInt(it.harga, 10);
    if (!it.produk_id || !(jumlah > 0) || !(harga >= 0)) {
      return res.status(400).json({
        success: false,
        message: "Setiap baris wajib berisi produk, harga, dan jumlah (> 0)",
      });
    }
    const tanggalExpired = it.tanggal_expired || null;
    baris.push({
      produk_id: it.produk_id,
      jumlah,
      harga,
      tanggal_expired: tanggalExpired,
      // Expired hari ini masih layak, hanya yang sebelum hari ini yang ditolak
      sudah_expired: !!tanggalExpired && tanggalExpired < hariIni,
    });
  }

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const kode = await buatKode(conn, tanggal);

    await conn.query(
      `INSERT INTO barang_masuk (kode_barang_masuk, tanggal, supplier, petugas_id)
       VALUES (?, ?, ?, ?)`,
      [kode, tanggal, supplier || null, petugas_id || null],
    );

    for (const b of baris) {
      await conn.query(
        `INSERT INTO detail_barang_masuk
           (barang_masuk_id, produk_id, harga, jumlah, jumlah_tersisa,
            tanggal_expired, status_expired, total)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          kode,
          b.produk_id,
          b.harga,
          b.jumlah,
          b.sudah_expired ? 0 : b.jumlah, // jumlah_tersisa
          b.tanggal_expired,
          b.sudah_expired ? 1 : 0, // status_expired
          b.harga * b.jumlah,
        ],
      );

      // Stok hanya bertambah kalau barang belum expired
      if (!b.sudah_expired) {
        await conn.query(
          "UPDATE produk SET stok = stok + ? WHERE kode_produk = ?",
          [b.jumlah, b.produk_id],
        );
      }
    }

    await conn.commit();

    const jumlahExpired = baris.filter((b) => b.sudah_expired).length;
    res.status(201).json({
      success: true,
      message: jumlahExpired
        ? `Barang masuk disimpan, ${jumlahExpired} produk sudah expired dan tidak masuk stok`
        : "Barang masuk berhasil disimpan",
      kode,
    });
  } catch (error) {
    await conn.rollback();

    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        success: false,
        message: "Produk atau petugas tidak ditemukan",
      });
    }
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal menyimpan barang masuk" });
  } finally {
    conn.release();
  }
});

// DELETE (stok produk dikurangi sebesar jumlah_tersisa)
router.delete("/:kode", async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const [header] = await conn.query(
      "SELECT kode_barang_masuk FROM barang_masuk WHERE kode_barang_masuk = ?",
      [req.params.kode],
    );
    if (!header.length) {
      await conn.rollback();
      return res.status(404).json({
        success: false,
        message: "Data barang masuk tidak ditemukan",
      });
    }

    const [detail] = await conn.query(
      "SELECT produk_id, jumlah_tersisa FROM detail_barang_masuk WHERE barang_masuk_id = ?",
      [req.params.kode],
    );

    for (const d of detail) {
      await conn.query(
        "UPDATE produk SET stok = GREATEST(stok - ?, 0) WHERE kode_produk = ?",
        [d.jumlah_tersisa || 0, d.produk_id],
      );
    }

    await conn.query("DELETE FROM barang_masuk WHERE kode_barang_masuk = ?", [
      req.params.kode,
    ]);

    await conn.commit();
    res.json({ success: true, message: "Barang masuk berhasil dihapus" });
  } catch (error) {
    await conn.rollback();

    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        success: false,
        message:
          "Barang masuk tidak bisa dihapus karena sudah dipakai di data lain (misalnya log expired)",
      });
    }
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal menghapus barang masuk" });
  } finally {
    conn.release();
  }
});

export default router;
