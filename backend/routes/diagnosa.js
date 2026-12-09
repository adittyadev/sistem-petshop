import express from "express";
import db from "../config/database.js";
import { hanyaKaryawan } from "../middleware/auth.js";

const router = express.Router();
const KELOMPOK = ["Gejala", "Makanan", "Lainnya"];

router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT d.id_diagnosa, d.nama_diagnosa, d.kelompok,
              COUNT(dp.produk_id) AS jumlah_produk
       FROM diagnosa d
       LEFT JOIN diagnosa_produk dp ON dp.diagnosa_id = d.id_diagnosa
       GROUP BY d.id_diagnosa
       ORDER BY FIELD(d.kelompok, 'Gejala', 'Makanan', 'Lainnya'), d.nama_diagnosa`,
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/saran", async (req, res) => {
  const ids = Array.isArray(req.body.ids)
    ? req.body.ids.map(Number).filter((n) => Number.isInteger(n) && n > 0)
    : [];

  if (ids.length === 0) {
    return res
      .status(400)
      .json({ success: false, message: "Pilih minimal satu diagnosa" });
  }

  try {
    const [rows] = await db.query(
      `SELECT p.kode_produk, p.nama_produk, p.kategori, p.harga, p.stok, p.foto,
              COUNT(*) AS cocok,
              GROUP_CONCAT(d.nama_diagnosa ORDER BY d.nama_diagnosa SEPARATOR ', ') AS alasan
       FROM diagnosa_produk dp
       JOIN produk p ON p.kode_produk = dp.produk_id
       JOIN diagnosa d ON d.id_diagnosa = dp.diagnosa_id
       WHERE dp.diagnosa_id IN (?)
       GROUP BY p.kode_produk
       ORDER BY cocok DESC, (p.stok > 0) DESC, p.nama_produk`,
      [ids],
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ================= KARYAWAN ================= */

// Tambah diagnosa
router.post("/", hanyaKaryawan, async (req, res) => {
  const nama = req.body.nama_diagnosa?.trim();
  const { kelompok } = req.body;

  if (!nama || !KELOMPOK.includes(kelompok)) {
    return res
      .status(400)
      .json({ success: false, message: "Nama dan kelompok wajib diisi" });
  }

  try {
    const [hasil] = await db.query(
      "INSERT INTO diagnosa (nama_diagnosa, kelompok) VALUES (?, ?)",
      [nama, kelompok],
    );
    res.status(201).json({
      success: true,
      message: "Diagnosa berhasil ditambahkan",
      data: { id_diagnosa: hasil.insertId },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Ubah diagnosa
router.put("/:id", hanyaKaryawan, async (req, res) => {
  const nama = req.body.nama_diagnosa?.trim();
  const { kelompok } = req.body;

  if (!nama || !KELOMPOK.includes(kelompok)) {
    return res
      .status(400)
      .json({ success: false, message: "Nama dan kelompok wajib diisi" });
  }

  try {
    const [hasil] = await db.query(
      "UPDATE diagnosa SET nama_diagnosa = ?, kelompok = ? WHERE id_diagnosa = ?",
      [nama, kelompok, req.params.id],
    );
    if (hasil.affectedRows === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Diagnosa tidak ditemukan" });
    }
    res.json({ success: true, message: "Diagnosa berhasil diubah" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Hapus diagnosa (relasi di diagnosa_produk ikut terhapus lewat cascade)
router.delete("/:id", hanyaKaryawan, async (req, res) => {
  try {
    const [hasil] = await db.query(
      "DELETE FROM diagnosa WHERE id_diagnosa = ?",
      [req.params.id],
    );
    if (hasil.affectedRows === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Diagnosa tidak ditemukan" });
    }
    res.json({ success: true, message: "Diagnosa berhasil dihapus" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Daftar kode produk yang terhubung ke satu diagnosa
router.get("/:id/produk", hanyaKaryawan, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT produk_id FROM diagnosa_produk WHERE diagnosa_id = ?",
      [req.params.id],
    );
    res.json({ success: true, data: rows.map((r) => r.produk_id) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Simpan ulang produk untuk satu diagnosa
// body: { produk: ["PRD001", "PRD004"] }
router.put("/:id/produk", hanyaKaryawan, async (req, res) => {
  const id = Number(req.params.id);
  const produk = Array.isArray(req.body.produk)
    ? [...new Set(req.body.produk.map(String))]
    : [];

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query("DELETE FROM diagnosa_produk WHERE diagnosa_id = ?", [id]);

    if (produk.length > 0) {
      await conn.query(
        "INSERT INTO diagnosa_produk (diagnosa_id, produk_id) VALUES ?",
        [produk.map((kode) => [id, kode])],
      );
    }

    await conn.commit();
    res.json({ success: true, message: "Produk saran berhasil disimpan" });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ success: false, message: err.message });
  } finally {
    conn.release();
  }
});

export default router;
