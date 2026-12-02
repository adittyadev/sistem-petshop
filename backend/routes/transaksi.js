import express from "express";
import db from "../config/database.js";

const router = express.Router();

const URUTAN = ["Di Siapkan", "Di Antar", "Di Terima"];
const METODE = ["Cash", "QRIS"];

class InputError extends Error {}

const hariIni = () => new Date().toLocaleDateString("sv-SE");

export const buatKode = async (conn, tanggal) => {
  const prefix = `TRX-${tanggal.replaceAll("-", "")}-`;
  const [rows] = await conn.query(
    `SELECT kode_transaksi FROM transaksi
     WHERE kode_transaksi LIKE ?
     ORDER BY kode_transaksi DESC LIMIT 1 FOR UPDATE`,
    [prefix + "%"],
  );
  const urut = rows.length ? Number(rows[0].kode_transaksi.slice(-3)) + 1 : 1;
  return prefix + String(urut).padStart(3, "0");
};

// Kurangi jumlah_tersisa pada batch barang masuk (expired terdekat lebih dulu)
export const kurangiBatch = async (conn, produkId, jumlah) => {
  const [batch] = await conn.query(
    `SELECT id, jumlah_tersisa FROM detail_barang_masuk
     WHERE produk_id = ? AND jumlah_tersisa > 0 AND status_expired = 0
       AND (tanggal_expired IS NULL OR tanggal_expired >= CURDATE())
     ORDER BY tanggal_expired IS NULL, tanggal_expired, id
     FOR UPDATE`,
    [produkId],
  );

  let sisa = jumlah;
  for (const b of batch) {
    if (sisa <= 0) break;
    const ambil = Math.min(b.jumlah_tersisa, sisa);
    await conn.query(
      "UPDATE detail_barang_masuk SET jumlah_tersisa = jumlah_tersisa - ? WHERE id = ?",
      [ambil, b.id],
    );
    sisa -= ambil;
  }
};

// READ semua
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        t.kode_transaksi,
        DATE_FORMAT(t.tanggal, '%Y-%m-%d') AS tanggal,
        p.namapelanggan,
        t.total_bayar,
        t.metode_pembayaran,
        t.jenis_transaksi,
        t.status_pembayaran,
        t.status_pesanan,
        t.dilihat_admin
      FROM transaksi t
      LEFT JOIN pelanggan p ON p.idpelanggan = t.pelanggan_id
      ORDER BY t.tanggal DESC, t.kode_transaksi DESC
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengambil data transaksi" });
  }
});

// READ satu (header + detail), sekaligus menandai sudah dilihat admin
router.get("/:kode", async (req, res) => {
  try {
    const [header] = await db.query(
      `SELECT
         t.kode_transaksi,
         DATE_FORMAT(t.tanggal, '%Y-%m-%d') AS tanggal,
         t.pelanggan_id, p.namapelanggan, p.no_hp, p.alamat,
         t.total_bayar, t.bayar, t.kembalian,
         t.metode_pembayaran, t.jenis_transaksi, t.bukti_pembayaran,
         t.status_pembayaran, t.status_pesanan,
         DATE_FORMAT(t.waktu_bayar, '%Y-%m-%d %H:%i') AS waktu_bayar,
         t.dilihat_admin
       FROM transaksi t
       LEFT JOIN pelanggan p ON p.idpelanggan = t.pelanggan_id
       WHERE t.kode_transaksi = ?`,
      [req.params.kode],
    );
    if (!header.length)
      return res
        .status(404)
        .json({ success: false, message: "Transaksi tidak ditemukan" });

    if (!header[0].dilihat_admin) {
      await db.query(
        "UPDATE transaksi SET dilihat_admin = 1 WHERE kode_transaksi = ?",
        [req.params.kode],
      );
    }

    const [detail] = await db.query(
      `SELECT d.id, d.produk_id, pr.nama_produk, d.harga, d.jumlah, d.total
       FROM detail_transaksi d
       LEFT JOIN produk pr ON pr.kode_produk = d.produk_id
       WHERE d.transaksi_id = ?
       ORDER BY d.id`,
      [req.params.kode],
    );

    res.json({ success: true, data: { ...header[0], detail } });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengambil detail transaksi" });
  }
});

// CREATE (transaksi kasir / offline)
router.post("/", async (req, res) => {
  const { pelanggan_id, metode_pembayaran, bayar, items } = req.body;

  if (!METODE.includes(metode_pembayaran))
    return res.status(400).json({
      success: false,
      message: "Pilih metode pembayaran (Cash atau QRIS)",
    });

  if (!Array.isArray(items) || items.length === 0)
    return res
      .status(400)
      .json({ success: false, message: "Tambahkan minimal satu produk" });

  // Gabungkan produk yang sama jika dipilih lebih dari satu baris
  const gabung = new Map();
  for (const it of items) {
    const jumlah = Number.parseInt(it.jumlah, 10);
    if (!it.produk_id || !(jumlah > 0)) {
      return res.status(400).json({
        success: false,
        message: "Setiap baris wajib berisi produk dan jumlah (> 0)",
      });
    }
    gabung.set(it.produk_id, (gabung.get(it.produk_id) || 0) + jumlah);
  }

  const tanggal = hariIni();
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const baris = [];
    let totalBayar = 0;

    for (const [produkId, jumlah] of gabung) {
      const [p] = await conn.query(
        "SELECT nama_produk, harga, stok FROM produk WHERE kode_produk = ? FOR UPDATE",
        [produkId],
      );
      if (!p.length) throw new InputError(`Produk ${produkId} tidak ditemukan`);
      if (p[0].harga == null)
        throw new InputError(`Harga ${p[0].nama_produk} belum diatur`);
      if (p[0].stok < jumlah)
        throw new InputError(
          `Stok ${p[0].nama_produk} tidak cukup (sisa ${p[0].stok})`,
        );

      const total = p[0].harga * jumlah;
      totalBayar += total;
      baris.push({ produk_id: produkId, harga: p[0].harga, jumlah, total });
    }

    let bayarFinal = totalBayar;
    if (metode_pembayaran === "Cash") {
      bayarFinal = Number.parseInt(bayar, 10);
      if (!(bayarFinal >= totalBayar))
        throw new InputError("Uang bayar kurang dari total belanja");
    }
    const kembalian = bayarFinal - totalBayar;

    const kode = await buatKode(conn, tanggal);

    await conn.query(
      `INSERT INTO transaksi
         (kode_transaksi, pelanggan_id, kasir_id, tanggal, total_bayar, bayar,
          kembalian, metode_pembayaran, jenis_transaksi, status_pembayaran,
          status_pesanan, waktu_bayar, dilihat_admin)
       VALUES (?, ?, NULL, ?, ?, ?, ?, ?, 'offline', 'lunas', 'Di Terima', NOW(), 1)`,
      [
        kode,
        pelanggan_id || null,
        tanggal,
        totalBayar,
        bayarFinal,
        kembalian,
        metode_pembayaran,
      ],
    );

    for (const b of baris) {
      await conn.query(
        `INSERT INTO detail_transaksi (transaksi_id, produk_id, harga, jumlah, total)
         VALUES (?, ?, ?, ?, ?)`,
        [kode, b.produk_id, b.harga, b.jumlah, b.total],
      );
      await conn.query(
        "UPDATE produk SET stok = stok - ? WHERE kode_produk = ?",
        [b.jumlah, b.produk_id],
      );
      await kurangiBatch(conn, b.produk_id, b.jumlah);
    }

    await conn.commit();
    res
      .status(201)
      .json({ success: true, message: "Transaksi berhasil disimpan", kode });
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
      .json({ success: false, message: "Gagal menyimpan transaksi" });
  } finally {
    conn.release();
  }
});

// VERIFIKASI pembayaran (menunggu -> lunas)
router.put("/:kode/verifikasi", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT status_pembayaran FROM transaksi WHERE kode_transaksi = ?",
      [req.params.kode],
    );
    if (!rows.length)
      return res
        .status(404)
        .json({ success: false, message: "Transaksi tidak ditemukan" });

    if (rows[0].status_pembayaran === "lunas")
      return res
        .status(400)
        .json({ success: false, message: "Pembayaran sudah lunas" });

    await db.query(
      `UPDATE transaksi
       SET status_pembayaran = 'lunas', waktu_bayar = NOW()
       WHERE kode_transaksi = ?`,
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

// UPDATE status pesanan (naik satu tahap)
router.put("/:kode/status", async (req, res) => {
  try {
    const { status_pesanan } = req.body;

    if (!URUTAN.includes(status_pesanan))
      return res
        .status(400)
        .json({ success: false, message: "Status pesanan tidak valid" });

    const [rows] = await db.query(
      "SELECT status_pembayaran, status_pesanan FROM transaksi WHERE kode_transaksi = ?",
      [req.params.kode],
    );
    if (!rows.length)
      return res
        .status(404)
        .json({ success: false, message: "Transaksi tidak ditemukan" });

    if (rows[0].status_pembayaran !== "lunas")
      return res.status(400).json({
        success: false,
        message: "Verifikasi pembayaran terlebih dahulu",
      });

    const sekarang = URUTAN.indexOf(rows[0].status_pesanan || "Di Siapkan");
    if (URUTAN.indexOf(status_pesanan) !== sekarang + 1)
      return res.status(400).json({
        success: false,
        message: "Status hanya bisa dinaikkan satu tahap",
      });

    await db.query(
      "UPDATE transaksi SET status_pesanan = ? WHERE kode_transaksi = ?",
      [status_pesanan, req.params.kode],
    );

    res.json({
      success: true,
      message: `Status diubah menjadi ${status_pesanan}`,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengubah status pesanan" });
  }
});

export default router;
