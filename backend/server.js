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
import laporanRouter from "./routes/laporan.js";
import dashboardRoutes from "./routes/dashboard.js";
import testimoniRoutes from "./routes/testimoni.js";
import ulasanRoutes from "./routes/ulasan.js";
import diagnosaRoutes from "./routes/diagnosa.js";
import diagnosaAiRoutes from "./routes/diagnosaAi.js";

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
app.use("/api/laporan", laporanRouter);

// Auth
app.use("/api/auth", authRoutes);

// Publik (GET) / karyawan (tulis)
app.use("/api/produk", publikBaca, produkRoutes);
app.use("/api/layanan", publikBaca, layananRoutes);

// Testimoni & ulasan produk (GET publik, POST pelanggan)
app.use("/api/testimoni", testimoniRoutes);
app.use("/api/ulasan", ulasanRoutes);

// Hanya karyawan
app.use("/api/pelanggan", hanyaKaryawan, pelangganRoutes);
app.use("/api/barang-masuk", hanyaKaryawan, barangMasukRoutes);
app.use("/api/transaksi", hanyaKaryawan, transaksiRoutes);
app.use("/api/grooming", hanyaKaryawan, groomingRoutes);

app.use("/api/saya", hanyaPelanggan, sayaRoutes);

app.use("/api/dashboard", hanyaKaryawan, dashboardRoutes);
app.use("/api/diagnosa", diagnosaRoutes);
app.use("/api/diagnosa-ai", diagnosaAiRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
