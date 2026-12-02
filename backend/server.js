import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import db from "./config/database.js";
import path from "path";
import { fileURLToPath } from "url";
import {
  hanyaKaryawan,
  hanyaPelanggan,
  publikBaca,
} from "./middleware/auth.js";
import authRoutes from "./routes/auth.js";
import produkRoutes from "./routes/produk.js";
import pelangganRoutes from "./routes/pelanggan.js";
import layananRoutes from "./routes/layanan.js";
import barangMasukRoutes from "./routes/barangMasuk.js";
import transaksiRoutes from "./routes/transaksi.js";
import groomingRoutes from "./routes/grooming.js";
import sayaRoutes from "./routes/saya.js";

dotenv.config();

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => {
  res.json({
    message: "API Sistem Petshop berhasil berjalan",
  });
});

app.get("/api/test-db", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT DATABASE() AS database_name");

    res.json({
      success: true,
      message: "Database berhasil terhubung",
      database: rows[0].database_name,
    });
  } catch (error) {
    console.error("Database error:", error.message);

    res.status(500).json({
      success: false,
      message: "Koneksi database gagal",
    });
  }
});

// Auth
app.use("/api/auth", authRoutes);

// Publik (GET) / karyawan (tulis)
app.use("/api/produk", publikBaca, produkRoutes);
app.use("/api/layanan", publikBaca, layananRoutes);

// Hanya karyawan
app.use("/api/pelanggan", hanyaKaryawan, pelangganRoutes);
app.use("/api/barang-masuk", hanyaKaryawan, barangMasukRoutes);
app.use("/api/transaksi", hanyaKaryawan, transaksiRoutes);
app.use("/api/grooming", hanyaKaryawan, groomingRoutes);

// Hanya pelanggan (data miliknya sendiri)
app.use("/api/saya", hanyaPelanggan, sayaRoutes);

// Dashboard karyawan
app.get("/api/dashboard/stats", hanyaKaryawan, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        (SELECT COUNT(*)
         FROM produk) AS total_produk,

        (SELECT COUNT(*)
         FROM transaksi
         WHERE tanggal = CURDATE()
         AND status_pembayaran = 'lunas'
        ) AS total_penjualan,

        (SELECT COUNT(*)
         FROM pelanggan) AS total_pelanggan,

        (SELECT COUNT(*)
         FROM grooming
         WHERE tanggal = CURDATE()
         AND status != 'batal'
        ) AS booking_grooming,

        (SELECT COALESCE(SUM(total_bayar), 0)
         FROM transaksi
         WHERE tanggal = CURDATE()
         AND status_pembayaran = 'lunas'
        ) AS pendapatan_penjualan,

        (SELECT COALESCE(SUM(total), 0)
         FROM grooming
         WHERE tanggal = CURDATE()
         AND status_pembayaran = 'lunas'
         AND status != 'batal'
        ) AS pendapatan_grooming
    `);

    const data = rows[0];

    res.json({
      success: true,
      data: {
        total_produk: Number(data.total_produk),
        total_penjualan: Number(data.total_penjualan),
        total_pelanggan: Number(data.total_pelanggan),
        booking_grooming: Number(data.booking_grooming),
        pendapatan_penjualan: Number(data.pendapatan_penjualan),
        pendapatan_grooming: Number(data.pendapatan_grooming),
        total_pendapatan:
          Number(data.pendapatan_penjualan) + Number(data.pendapatan_grooming),
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    res.status(500).json({
      success: false,
      message: "Gagal mengambil statistik dashboard",
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
