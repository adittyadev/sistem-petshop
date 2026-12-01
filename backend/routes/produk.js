import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import db from "../config/database.js";
import upload from "../config/upload.js";

const router = express.Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const hapusFile = (nama) => {
  if (!nama) return;
  const lokasi = path.join(__dirname, "..", "uploads", "produk", nama);
  if (fs.existsSync(lokasi)) fs.unlinkSync(lokasi);
};

router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM produk ORDER BY created_at DESC",
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengambil data produk" });
  }
});

// READ satu
router.get("/:kode", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM produk WHERE kode_produk = ?",
      [req.params.kode],
    );
    if (!rows.length)
      return res
        .status(404)
        .json({ success: false, message: "Produk tidak ditemukan" });

    res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengambil detail produk" });
  }
});

// CREATE
router.post("/", upload.single("foto"), async (req, res) => {
  try {
    const { kode_produk, nama_produk, kategori, harga, stok } = req.body;

    if (!kode_produk || !nama_produk) {
      if (req.file) hapusFile(req.file.filename);
      return res.status(400).json({
        success: false,
        message: "Kode produk dan nama produk wajib diisi",
      });
    }

    await db.query(
      `INSERT INTO produk (kode_produk, nama_produk, kategori, harga, stok, foto)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        kode_produk,
        nama_produk,
        kategori || null,
        harga || null,
        stok || 0,
        req.file ? req.file.filename : null,
      ],
    );

    res
      .status(201)
      .json({ success: true, message: "Produk berhasil ditambahkan" });
  } catch (error) {
    if (req.file) hapusFile(req.file.filename);

    if (error.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json({ success: false, message: "Kode produk sudah digunakan" });
    }
    console.error(error);
    res.status(500).json({ success: false, message: "Gagal menambah produk" });
  }
});

// UPDATE
router.put("/:kode", upload.single("foto"), async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT foto FROM produk WHERE kode_produk = ?",
      [req.params.kode],
    );
    if (!rows.length) {
      if (req.file) hapusFile(req.file.filename);
      return res
        .status(404)
        .json({ success: false, message: "Produk tidak ditemukan" });
    }

    const { nama_produk, kategori, harga, stok } = req.body;
    let foto = rows[0].foto;

    if (req.file) {
      hapusFile(foto);
      foto = req.file.filename;
    }

    await db.query(
      `UPDATE produk
       SET nama_produk = ?, kategori = ?, harga = ?, stok = ?, foto = ?
       WHERE kode_produk = ?`,
      [
        nama_produk,
        kategori || null,
        harga || null,
        stok || 0,
        foto,
        req.params.kode,
      ],
    );

    res.json({ success: true, message: "Produk berhasil diperbarui" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal memperbarui produk" });
  }
});

// DELETE
router.delete("/:kode", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT foto FROM produk WHERE kode_produk = ?",
      [req.params.kode],
    );
    if (!rows.length)
      return res
        .status(404)
        .json({ success: false, message: "Produk tidak ditemukan" });

    await db.query("DELETE FROM produk WHERE kode_produk = ?", [
      req.params.kode,
    ]);
    hapusFile(rows[0].foto);

    res.json({ success: true, message: "Produk berhasil dihapus" });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        success: false,
        message:
          "Produk tidak bisa dihapus karena sudah dipakai di data transaksi/barang masuk",
      });
    }
    console.error(error);
    res.status(500).json({ success: false, message: "Gagal menghapus produk" });
  }
});

export default router;
