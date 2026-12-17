import express from "express";
import multer from "multer";
import { rateLimit, ipKeyGenerator } from "express-rate-limit";
import db from "../config/database.js";
import { verifikasiToken, hanyaPelanggan } from "../middleware/auth.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(), // foto tidak disimpan, langsung diproses
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    cb(null, ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)),
});

// Maksimal 10 diagnosa per jam per pelanggan (menjaga kuota gratis)
const batas = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  keyGenerator: (req) =>
    req.user?.id ? `user:${req.user.id}` : ipKeyGenerator(req.ip),
  message: {
    success: false,
    message: "Terlalu banyak diagnosa, coba lagi nanti",
  },
});

const MODEL_UTAMA = process.env.GEMINI_MODEL || "gemini-flash-latest";
const MODEL_CADANGAN =
  process.env.GEMINI_MODEL_CADANGAN || "gemini-flash-lite-latest";
const STATUS_SIBUK = [500, 503, 504];
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

// Coba model utama; jika server Gemini sibuk, ulangi (1s, 2s) lalu pindah ke model cadangan
async function panggilGemini(body) {
  let resp;
  for (const model of new Set([MODEL_UTAMA, MODEL_CADANGAN])) {
    for (let coba = 0; coba < 3; coba++) {
      resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": process.env.GEMINI_API_KEY,
          },
          body,
        },
      );
      if (resp.ok) return resp;
      if (resp.status === 429) break; // kuota model ini habis, langsung ke cadangan
      if (!STATUS_SIBUK.includes(resp.status)) return resp; // error lain: jangan diulang
      if (coba < 2) await tunggu(1000 * 2 ** coba);
    }
  }
  return resp;
}

const SYSTEM = `Kamu asisten kesehatan kucing untuk BigBoss Petshop di Padang.
Pemilik mengirim foto kotoran kucing atau foto kucingnya. Analisis dengan hati-hati.

Aturan:
- Ini perkiraan, bukan diagnosis pasti. Pakai kata "kemungkinan".
- Foto kotoran: amati warna, konsistensi, darah, lendir, cacing, benda asing.
- Foto kondisi kucing: amati mata (belekan, merah, berair), hidung, telinga (kotoran hitam, tungau), kulit (luka, kerak, botak, jamur, kutu), bulu (rontok, kusam, kusut), mulut dan gigi, serta kondisi tubuh (terlalu kurus atau gemuk).
- Nilai berdasarkan isi foto yang sebenarnya, walaupun berbeda dari jenis yang dipilih pemilik. Foto tidak bisa menilai penyakit dalam (misalnya organ), jadi sebutkan batasan itu bila relevan.
- Jika foto bukan kotoran/kucing atau terlalu buram, isi gambar_valid=false dan minta foto ulang di ringkasan.
- Jangan menyebut dosis obat atau obat resep dokter.
- Jika ada tanda bahaya (darah banyak, tinja hitam, lemas, diare berkepanjangan, anak kucing, muntah terus), set perlu_dokter=true dan jangan memaksakan produk.
- Produk HANYA boleh dari daftar yang diberikan, pakai kode persis dari daftar. Pilih paling banyak 4 yang benar-benar relevan; kosongkan jika tidak ada yang cocok.
- Bahasa Indonesia sederhana.

Balas HANYA JSON valid tanpa teks lain dan tanpa markdown, dengan bentuk:
{
  "gambar_valid": true,
  "ringkasan": "…",
  "kemungkinan_penyebab": [
    { "nama": "…", "penjelasan": "…", "keyakinan": "rendah|sedang|tinggi" }
  ],
  "perawatan_di_rumah": ["…"],
  "tanda_bahaya": ["…"],
  "perlu_dokter": false,
  "produk_disarankan": [ { "kode_produk": "…", "alasan": "…" } ]
}`;

router.post(
  "/",
  verifikasiToken,
  hanyaPelanggan,
  batas,
  upload.single("foto"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Foto wajib diunggah (JPG/PNG/WEBP, maks 5MB)",
        });
      }
      const keluhan = String(req.body.keluhan || "").slice(0, 300);
      const jenis = req.body.jenis === "kucing" ? "kucing" : "kotoran";
      const labelJenis =
        jenis === "kucing"
          ? "foto kondisi tubuh kucing (mata, kulit, bulu, telinga, atau mulut)"
          : "foto kotoran kucing";

      const [produk] = await db.query(
        "SELECT kode_produk, nama_produk, kategori, harga, stok, foto FROM produk WHERE stok > 0",
      );
      const daftar = produk.map((p) => ({
        kode_produk: p.kode_produk,
        nama: p.nama_produk,
        kategori: p.kategori,
      }));

      const body = JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: [
          {
            role: "user",
            parts: [
              {
                inline_data: {
                  mime_type: req.file.mimetype,
                  data: req.file.buffer.toString("base64"),
                },
              },
              {
                text: `Jenis foto: ${labelJenis}\nKeluhan pemilik: ${keluhan || "-"}\n\nDaftar produk toko:\n${JSON.stringify(daftar)}`,
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.4,
          maxOutputTokens: 4000,
        },
      });

      const resp = await panggilGemini(body);

      if (resp.status === 429 || resp.status === 503) {
        return res.status(503).json({
          success: false,
          message: "Layanan AI sedang padat, coba lagi beberapa menit lagi",
        });
      }
      if (!resp.ok) throw new Error(await resp.text());

      const data = await resp.json();
      const teks =
        data.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || "")
          .join("") || "";
      const hasil = JSON.parse(teks.replace(/```json|```/g, "").trim());

      // Pastikan produk benar-benar ada, lalu gabungkan dengan data toko
      const peta = new Map(produk.map((p) => [p.kode_produk, p]));
      hasil.produk_disarankan = (hasil.produk_disarankan || [])
        .filter((x) => peta.has(x.kode_produk))
        .slice(0, 4)
        .map((x) => ({ ...peta.get(x.kode_produk), alasan: x.alasan }));

      res.json({ success: true, data: hasil });
    } catch (err) {
      console.error("Diagnosa AI:", err);
      res.status(500).json({
        success: false,
        message: "Diagnosa gagal diproses, coba lagi",
      });
    }
  },
);

export default router;
