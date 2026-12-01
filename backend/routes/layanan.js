import express from "express";
import db from "../config/database.js";

const router = express.Router();

// READ semua
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM layanan ORDER BY id_layanan DESC",
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengambil data layanan" });
  }
});

// READ satu
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM layanan WHERE id_layanan = ?",
      [req.params.id],
    );
    if (!rows.length)
      return res
        .status(404)
        .json({ success: false, message: "Layanan tidak ditemukan" });

    res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengambil detail layanan" });
  }
});

// CREATE
router.post("/", async (req, res) => {
  try {
    const { nama_layanan, harga } = req.body;

    if (!nama_layanan) {
      return res
        .status(400)
        .json({ success: false, message: "Nama layanan wajib diisi" });
    }

    await db.query("INSERT INTO layanan (nama_layanan, harga) VALUES (?, ?)", [
      nama_layanan,
      harga === "" || harga == null ? null : harga,
    ]);

    res
      .status(201)
      .json({ success: true, message: "Layanan berhasil ditambahkan" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Gagal menambah layanan" });
  }
});

// UPDATE
router.put("/:id", async (req, res) => {
  try {
    const { nama_layanan, harga } = req.body;

    if (!nama_layanan) {
      return res
        .status(400)
        .json({ success: false, message: "Nama layanan wajib diisi" });
    }

    const [result] = await db.query(
      "UPDATE layanan SET nama_layanan = ?, harga = ? WHERE id_layanan = ?",
      [
        nama_layanan,
        harga === "" || harga == null ? null : harga,
        req.params.id,
      ],
    );

    if (result.affectedRows === 0)
      return res
        .status(404)
        .json({ success: false, message: "Layanan tidak ditemukan" });

    res.json({ success: true, message: "Layanan berhasil diperbarui" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal memperbarui layanan" });
  }
});

// DELETE
router.delete("/:id", async (req, res) => {
  try {
    const [result] = await db.query(
      "DELETE FROM layanan WHERE id_layanan = ?",
      [req.params.id],
    );

    if (result.affectedRows === 0)
      return res
        .status(404)
        .json({ success: false, message: "Layanan tidak ditemukan" });

    res.json({ success: true, message: "Layanan berhasil dihapus" });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        success: false,
        message:
          "Layanan tidak bisa dihapus karena sudah dipakai di data grooming",
      });
    }
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal menghapus layanan" });
  }
});

export default router;
