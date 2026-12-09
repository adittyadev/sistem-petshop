import express from "express";
import db from "../config/database.js";
import { hanyaPelanggan } from "../middleware/auth.js";

const router = express.Router();

// Pastikan tabel testimoni tersedia
db.query(`
  CREATE TABLE IF NOT EXISTS testimoni (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    pelanggan_id INT UNSIGNED NOT NULL,
    rating TINYINT NOT NULL DEFAULT 5,
    isi TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_testimoni_pelanggan
      FOREIGN KEY (pelanggan_id) REFERENCES pelanggan(idpelanggan)
      ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
`).catch((err) => console.error("Gagal inisialisasi tabel testimoni:", err));

// GET semua testimoni pelanggan (publik)
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT t.id, t.rating, t.isi, t.created_at,
              p.namapelanggan, p.foto
       FROM testimoni t
       JOIN pelanggan p ON p.idpelanggan = t.pelanggan_id
       ORDER BY t.created_at DESC
       LIMIT 9`,
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengambil testimoni" });
  }
});

// POST tambah testimoni (khusus pelanggan yang sudah login)
router.post("/", hanyaPelanggan, async (req, res) => {
  const rating = Number(req.body.rating);
  const isi = String(req.body.isi || "").trim();

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res
      .status(400)
      .json({ success: false, message: "Rating harus antara 1 sampai 5" });
  }
  if (!isi || isi.length > 500) {
    return res.status(400).json({
      success: false,
      message: "Isi testimoni wajib diisi (maksimal 500 karakter)",
    });
  }

  try {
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
      "INSERT INTO testimoni (pelanggan_id, rating, isi) VALUES (?, ?, ?)",
      [pelangganId, rating, isi],
    );

    const [rows] = await db.query(
      `SELECT t.id, t.rating, t.isi, t.created_at,
              p.namapelanggan, p.foto
       FROM testimoni t
       JOIN pelanggan p ON p.idpelanggan = t.pelanggan_id
       WHERE t.id = ?`,
      [result.insertId],
    );

    res.status(201).json({
      success: true,
      message: "Terima kasih! Testimoni berhasil dikirim.",
      data: rows[0],
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal menyimpan testimoni" });
  }
});

export default router;
