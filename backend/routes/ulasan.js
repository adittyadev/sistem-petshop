import express from "express";
import db from "../config/database.js";
import { hanyaPelanggan } from "../middleware/auth.js";

const router = express.Router();

// Pastikan tabel ulasan_produk tersedia
db.query(`
  CREATE TABLE IF NOT EXISTS ulasan_produk (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    produk_id VARCHAR(20) COLLATE utf8mb4_general_ci NOT NULL,
    pelanggan_id INT UNSIGNED NOT NULL,
    rating TINYINT NOT NULL DEFAULT 5,
    komentar TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ulasan_produk
      FOREIGN KEY (produk_id) REFERENCES produk(kode_produk)
      ON DELETE CASCADE,
    CONSTRAINT fk_ulasan_pelanggan
      FOREIGN KEY (pelanggan_id) REFERENCES pelanggan(idpelanggan)
      ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
`).catch((err) =>
  console.error("Gagal inisialisasi tabel ulasan_produk:", err),
);

// GET daftar ulasan & rating untuk satu produk (publik)
router.get("/:kode", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT u.id, u.produk_id, u.rating, u.komentar, u.created_at,
              p.namapelanggan, p.foto
       FROM ulasan_produk u
       JOIN pelanggan p ON p.idpelanggan = u.pelanggan_id
       WHERE u.produk_id = ?
       ORDER BY u.created_at DESC`,
      [req.params.kode],
    );

    const total = rows.length;
    const rata =
      total > 0
        ? Number(
            (
              rows.reduce((s, r) => s + Number(r.rating || 0), 0) / total
            ).toFixed(1),
          )
        : 0;

    res.json({
      success: true,
      data: rows,
      rata_rating: rata,
      total_ulasan: total,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengambil ulasan produk" });
  }
});

// POST tambah ulasan & rating produk (khusus pelanggan yang sudah login)
router.post("/:kode", hanyaPelanggan, async (req, res) => {
  const rating = Number(req.body.rating);
  const komentar = String(req.body.komentar || "").trim();

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res
      .status(400)
      .json({ success: false, message: "Rating harus antara 1 sampai 5" });
  }
  if (!komentar || komentar.length > 500) {
    return res.status(400).json({
      success: false,
      message: "Komentar wajib diisi (maksimal 500 karakter)",
    });
  }

  try {
    const [produkRows] = await db.query(
      "SELECT kode_produk FROM produk WHERE kode_produk = ?",
      [req.params.kode],
    );
    if (!produkRows.length) {
      return res
        .status(404)
        .json({ success: false, message: "Produk tidak ditemukan" });
    }

    const [users] = await db.query(
      "SELECT pelanggan_id FROM users WHERE id = ?",
      [req.user.id],
    );
    const pelangganId = users[0]?.pelanggan_id;
    if (!pelangganId) {
      return res.status(403).json({
        success: false,
        message: "Akun belum terhubung dengan data pelanggan",
      });
    }

    const [result] = await db.query(
      "INSERT INTO ulasan_produk (produk_id, pelanggan_id, rating, komentar) VALUES (?, ?, ?, ?)",
      [req.params.kode, pelangganId, rating, komentar],
    );

    const [rows] = await db.query(
      `SELECT u.id, u.produk_id, u.rating, u.komentar, u.created_at,
              p.namapelanggan, p.foto
       FROM ulasan_produk u
       JOIN pelanggan p ON p.idpelanggan = u.pelanggan_id
       WHERE u.id = ?`,
      [result.insertId],
    );

    res.status(201).json({
      success: true,
      message: "Ulasan berhasil dikirim!",
      data: rows[0],
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal menyimpan ulasan produk" });
  }
});

export default router;
