import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import db from "../config/database.js";

const router = express.Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const folderFoto = path.join(__dirname, "..", "uploads", "pelanggan");

fs.mkdirSync(folderFoto, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, folderFoto),
    filename: (req, file, cb) => {
      const unik = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, "pelanggan-" + unik + path.extname(file.originalname));
    },
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    /image\/(jpeg|png|webp|pjpeg)/.test(file.mimetype)
      ? cb(null, true)
      : cb(new Error("File harus berupa gambar JPG/PNG/WEBP")),
});

const hapusFile = (nama) => {
  if (!nama) return;
  const lokasi = path.join(folderFoto, nama);
  if (fs.existsSync(lokasi)) fs.unlinkSync(lokasi);
};

// READ semua
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM pelanggan ORDER BY created_at DESC",
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengambil data pelanggan" });
  }
});

// READ satu
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM pelanggan WHERE idpelanggan = ?",
      [req.params.id],
    );
    if (!rows.length)
      return res
        .status(404)
        .json({ success: false, message: "Pelanggan tidak ditemukan" });

    res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengambil detail pelanggan" });
  }
});

// CREATE
router.post("/", upload.single("foto"), async (req, res) => {
  try {
    const { namapelanggan, no_hp, alamat } = req.body;

    if (!namapelanggan) {
      if (req.file) hapusFile(req.file.filename);
      return res
        .status(400)
        .json({ success: false, message: "Nama pelanggan wajib diisi" });
    }

    await db.query(
      `INSERT INTO pelanggan (namapelanggan, no_hp, alamat, foto)
       VALUES (?, ?, ?, ?)`,
      [
        namapelanggan,
        no_hp || null,
        alamat || null,
        req.file ? req.file.filename : null,
      ],
    );

    res
      .status(201)
      .json({ success: true, message: "Pelanggan berhasil ditambahkan" });
  } catch (error) {
    if (req.file) hapusFile(req.file.filename);
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal menambah pelanggan" });
  }
});

// UPDATE
router.put("/:id", upload.single("foto"), async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT foto FROM pelanggan WHERE idpelanggan = ?",
      [req.params.id],
    );
    if (!rows.length) {
      if (req.file) hapusFile(req.file.filename);
      return res
        .status(404)
        .json({ success: false, message: "Pelanggan tidak ditemukan" });
    }

    const { namapelanggan, no_hp, alamat } = req.body;

    if (!namapelanggan) {
      if (req.file) hapusFile(req.file.filename);
      return res
        .status(400)
        .json({ success: false, message: "Nama pelanggan wajib diisi" });
    }

    let foto = rows[0].foto;
    if (req.file) {
      hapusFile(foto);
      foto = req.file.filename;
    }

    await db.query(
      `UPDATE pelanggan
       SET namapelanggan = ?, no_hp = ?, alamat = ?, foto = ?
       WHERE idpelanggan = ?`,
      [namapelanggan, no_hp || null, alamat || null, foto, req.params.id],
    );

    res.json({ success: true, message: "Pelanggan berhasil diperbarui" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal memperbarui pelanggan" });
  }
});

// DELETE
router.delete("/:id", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT foto FROM pelanggan WHERE idpelanggan = ?",
      [req.params.id],
    );
    if (!rows.length)
      return res
        .status(404)
        .json({ success: false, message: "Pelanggan tidak ditemukan" });

    await db.query("DELETE FROM pelanggan WHERE idpelanggan = ?", [
      req.params.id,
    ]);
    hapusFile(rows[0].foto);

    res.json({ success: true, message: "Pelanggan berhasil dihapus" });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        success: false,
        message:
          "Pelanggan tidak bisa dihapus karena sudah dipakai di data transaksi/grooming",
      });
    }
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal menghapus pelanggan" });
  }
});

export default router;
