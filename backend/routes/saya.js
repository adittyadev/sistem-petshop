import express from "express";
import bcrypt from "bcryptjs";
import fs from "fs";
import db from "../config/database.js";
import uploadBukti from "../config/uploadBukti.js";
import { buatKode as buatKodeGrooming } from "./grooming.js";
import { buatKode as buatKodeTransaksi, kurangiBatch } from "./transaksi.js";
import path from "path";
import uploadFoto, { FOLDER_FOTO } from "../config/uploadFoto.js";

const router = express.Router();

const METODE = ["Cash", "QRIS"];

class InputError extends Error {}

// Ambil pelanggan_id milik akun yang sedang login
router.use(async (req, res, next) => {
  try {
    const [rows] = await db.query(
      "SELECT pelanggan_id FROM users WHERE id = ?",
      [req.user.id],
    );
    if (!rows.length || !rows[0].pelanggan_id)
      return res.status(403).json({
        success: false,
        message: "Akun belum terhubung dengan data pelanggan",
      });

    req.pelangganId = rows[0].pelanggan_id;
    next();
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Terjadi kesalahan server" });
  }
});

const lampirkan = (rows, kunci, detail, kunciDetail) =>
  rows.map((r) => ({
    ...r,
    detail: detail.filter((d) => d[kunciDetail] === r[kunci]),
  }));

// PROFIL (lihat)
router.get("/profil", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT u.nama_lengkap, u.email, u.username, p.no_hp, p.alamat, p.foto
       FROM users u
       JOIN pelanggan p ON p.idpelanggan = u.pelanggan_id
       WHERE u.id = ?`,
      [req.user.id],
    );
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Gagal mengambil profil" });
  }
});

// PROFIL (ubah)
router.put("/profil", async (req, res) => {
  const nama = (req.body.nama_lengkap || "").trim();
  const noHp = (req.body.no_hp || "").trim();
  const alamat = (req.body.alamat || "").trim();

  const tolak = (pesan) =>
    res.status(400).json({ success: false, message: pesan });

  if (!nama) return tolak("Nama lengkap wajib diisi");
  if (nama.length > 100) return tolak("Nama maksimal 100 karakter");
  if (noHp.length > 20) return tolak("No. HP maksimal 20 karakter");
  if (alamat.length > 60) return tolak("Alamat maksimal 60 karakter");

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query("UPDATE users SET nama_lengkap = ? WHERE id = ?", [
      nama,
      req.user.id,
    ]);
    await conn.query(
      `UPDATE pelanggan SET namapelanggan = ?, no_hp = ?, alamat = ?
       WHERE idpelanggan = ?`,
      [nama, noHp || null, alamat || null, req.pelangganId],
    );

    await conn.commit();
    res.json({
      success: true,
      message: "Profil berhasil diperbarui",
      nama_lengkap: nama,
    });
  } catch (error) {
    await conn.rollback();
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal memperbarui profil" });
  } finally {
    conn.release();
  }
});

router.put("/foto", uploadFoto, async (req, res) => {
  if (!req.file)
    return res
      .status(400)
      .json({ success: false, message: "Pilih foto terlebih dahulu" });

  try {
    const [lama] = await db.query(
      "SELECT foto FROM pelanggan WHERE idpelanggan = ?",
      [req.pelangganId],
    );

    await db.query("UPDATE pelanggan SET foto = ? WHERE idpelanggan = ?", [
      req.file.filename,
      req.pelangganId,
    ]);

    // Hapus file foto lama supaya folder tidak menumpuk
    const fotoLama = lama[0]?.foto;
    if (fotoLama)
      fs.unlink(path.join(FOLDER_FOTO, path.basename(fotoLama)), () => {});

    res.json({
      success: true,
      message: "Foto profil berhasil diperbarui",
      foto: req.file.filename,
    });
  } catch (error) {
    // Query gagal: buang file yang sudah terlanjur diunggah
    fs.unlink(req.file.path, () => {});
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal memperbarui foto profil" });
  }
});

// GANTI PASSWORD
router.put("/password", async (req, res) => {
  try {
    const { password_lama, password_baru } = req.body;

    if (!password_lama || !password_baru)
      return res.status(400).json({
        success: false,
        message: "Password lama dan baru wajib diisi",
      });
    if (password_baru.length < 8)
      return res.status(400).json({
        success: false,
        message: "Password baru minimal 8 karakter",
      });

    const [rows] = await db.query("SELECT password FROM users WHERE id = ?", [
      req.user.id,
    ]);
    const cocok =
      rows.length &&
      rows[0].password &&
      (await bcrypt.compare(password_lama, rows[0].password));

    if (!cocok)
      return res
        .status(400)
        .json({ success: false, message: "Password lama salah" });

    const hash = await bcrypt.hash(password_baru, 10);
    await db.query("UPDATE users SET password = ? WHERE id = ?", [
      hash,
      req.user.id,
    ]);

    res.json({ success: true, message: "Password berhasil diganti" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengganti password" });
  }
});

// RIWAYAT TRANSAKSI milik sendiri
router.get("/transaksi", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT kode_transaksi,
              DATE_FORMAT(tanggal, '%Y-%m-%d') AS tanggal,
              total_bayar, metode_pembayaran, jenis_transaksi,
              status_pembayaran, status_pesanan
       FROM transaksi
       WHERE pelanggan_id = ?
       ORDER BY tanggal DESC, kode_transaksi DESC`,
      [req.pelangganId],
    );

    if (!rows.length) return res.json({ success: true, data: [] });

    const [detail] = await db.query(
      `SELECT d.transaksi_id, d.produk_id, p.nama_produk, d.harga, d.jumlah, d.total
       FROM detail_transaksi d
       LEFT JOIN produk p ON p.kode_produk = d.produk_id
       WHERE d.transaksi_id IN (?)
       ORDER BY d.id`,
      [rows.map((r) => r.kode_transaksi)],
    );

    res.json({
      success: true,
      data: lampirkan(rows, "kode_transaksi", detail, "transaksi_id"),
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengambil riwayat transaksi" });
  }
});

// STATUS GROOMING milik sendiri
router.get("/grooming", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT kode_grooming,
              DATE_FORMAT(tanggal, '%Y-%m-%d') AS tanggal,
              total, metode_pembayaran, status_pembayaran, status
       FROM grooming
       WHERE pelanggan_id = ?
       ORDER BY tanggal DESC, kode_grooming DESC`,
      [req.pelangganId],
    );

    if (!rows.length) return res.json({ success: true, data: [] });

    const [detail] = await db.query(
      `SELECT grooming_id, jenis_layanan, harga
       FROM detail_grooming
       WHERE grooming_id IN (?)
       ORDER BY id`,
      [rows.map((r) => r.kode_grooming)],
    );

    res.json({
      success: true,
      data: lampirkan(rows, "kode_grooming", detail, "grooming_id"),
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengambil status grooming" });
  }
});

// BOOKING grooming oleh pelanggan (status awal: menunggu verifikasi karyawan)
router.post("/grooming", uploadBukti, async (req, res) => {
  const hapusBukti = () => {
    if (req.file) fs.unlink(req.file.path, () => {});
  };
  const tolak = (pesan) => {
    hapusBukti();
    return res.status(400).json({ success: false, message: pesan });
  };

  const idLayanan = Number(req.body.id_layanan);
  const tanggal = req.body.tanggal || "";
  const metode = req.body.metode_pembayaran;

  if (!METODE.includes(metode))
    return tolak("Pilih metode pembayaran (Cash atau QRIS)");

  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) return tolak("Tanggal wajib diisi");

  const hariIni = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Jakarta",
  });
  if (tanggal < hariIni) return tolak("Tanggal tidak boleh sebelum hari ini");

  if (!Number.isInteger(idLayanan) || idLayanan <= 0)
    return tolak("Layanan tidak valid");

  if (metode === "QRIS" && !req.file)
    return tolak("Unggah bukti pembayaran QRIS terlebih dahulu");

  // Cash tidak butuh bukti
  if (metode === "Cash") hapusBukti();

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const [l] = await conn.query(
      "SELECT nama_layanan, harga FROM layanan WHERE id_layanan = ?",
      [idLayanan],
    );
    if (!l.length) throw new InputError("Layanan tidak ditemukan");

    const { nama_layanan: nama, harga } = l[0];
    if (!nama) throw new InputError("Nama layanan kosong");
    if (nama.length > 100)
      throw new InputError("Nama layanan lebih dari 100 karakter");
    if (harga == null)
      throw new InputError(`Harga layanan ${nama} belum diatur`);

    const kode = await buatKodeGrooming(conn, tanggal);
    const qris = metode === "QRIS";

    await conn.query(
      `INSERT INTO grooming
         (kode_grooming, pelanggan_id, kasir_id, tanggal, total, bayar,
          kembalian, metode_pembayaran, bukti_pembayaran,
          status_pembayaran, status, dilihat_admin)
       VALUES (?, ?, NULL, ?, ?, ?, 0, ?, ?, 'menunggu', 'proses', 0)`,
      [
        kode,
        req.pelangganId,
        tanggal,
        harga,
        qris ? harga : 0,
        metode,
        qris ? req.file.filename : null,
      ],
    );

    await conn.query(
      `INSERT INTO detail_grooming (grooming_id, jenis_layanan, harga)
       VALUES (?, ?, ?)`,
      [kode, nama, harga],
    );

    await conn.commit();
    res
      .status(201)
      .json({ success: true, message: "Booking berhasil dibuat", kode });
  } catch (error) {
    await conn.rollback();
    if (metode === "QRIS") hapusBukti();

    if (error instanceof InputError)
      return res.status(400).json({ success: false, message: error.message });

    console.error(error);
    res.status(500).json({ success: false, message: "Gagal membuat booking" });
  } finally {
    conn.release();
  }
});

// PESAN PRODUK oleh pelanggan, bisa lebih dari satu produk
// (status awal: menunggu verifikasi karyawan)
router.post("/transaksi", uploadBukti, async (req, res) => {
  const hapusBukti = () => {
    if (req.file) fs.unlink(req.file.path, () => {});
  };
  const tolak = (pesan) => {
    hapusBukti();
    return res.status(400).json({ success: false, message: pesan });
  };

  const metode = req.body.metode_pembayaran;

  // items dikirim sebagai JSON string: [{ produk_id, jumlah }]
  let items;
  try {
    items = JSON.parse(req.body.items || "[]");
  } catch {
    return tolak("Data produk tidak valid");
  }
  if (!Array.isArray(items) || items.length === 0)
    return tolak("Pilih minimal satu produk");
  if (items.length > 50)
    return tolak("Terlalu banyak produk dalam satu pesanan");

  // Gabungkan produk yang sama
  const gabung = new Map();
  for (const it of items) {
    const produkId = String(it?.produk_id || "").trim();
    const jumlah = Number.parseInt(it?.jumlah, 10);
    if (!produkId || !(jumlah > 0))
      return tolak("Setiap produk wajib memiliki jumlah minimal 1");
    gabung.set(produkId, (gabung.get(produkId) || 0) + jumlah);
  }

  if (!METODE.includes(metode))
    return tolak("Pilih metode pembayaran (Cash atau QRIS)");
  if (metode === "QRIS" && !req.file)
    return tolak("Unggah bukti pembayaran QRIS terlebih dahulu");

  // Cash tidak butuh bukti
  if (metode === "Cash") hapusBukti();

  const tanggal = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Jakarta",
  });

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const baris = [];
    let totalBayar = 0;

    // Urut by kode produk supaya urutan penguncian selalu sama (hindari deadlock)
    const urut = [...gabung.entries()].sort((x, y) => x[0].localeCompare(y[0]));

    for (const [produkId, jumlah] of urut) {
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

    const qris = metode === "QRIS";
    const kode = await buatKodeTransaksi(conn, tanggal);

    await conn.query(
      `INSERT INTO transaksi
         (kode_transaksi, pelanggan_id, kasir_id, tanggal, total_bayar, bayar,
          kembalian, metode_pembayaran, jenis_transaksi, bukti_pembayaran,
          status_pembayaran, status_pesanan, waktu_bayar, dilihat_admin)
       VALUES (?, ?, NULL, ?, ?, ?, 0, ?, 'online', ?, 'menunggu', 'Di Siapkan', NULL, 0)`,
      [
        kode,
        req.pelangganId,
        tanggal,
        totalBayar,
        qris ? totalBayar : 0,
        metode,
        qris ? req.file.filename : null,
      ],
    );

    for (const b of baris) {
      await conn.query(
        `INSERT INTO detail_transaksi (transaksi_id, produk_id, harga, jumlah, total)
         VALUES (?, ?, ?, ?, ?)`,
        [kode, b.produk_id, b.harga, b.jumlah, b.total],
      );
      // Stok langsung dikunci agar tidak terjual ganda
      await conn.query(
        "UPDATE produk SET stok = stok - ? WHERE kode_produk = ?",
        [b.jumlah, b.produk_id],
      );
      await kurangiBatch(conn, b.produk_id, b.jumlah);
    }

    await conn.commit();
    res
      .status(201)
      .json({ success: true, message: "Pesanan berhasil dibuat", kode });
  } catch (error) {
    await conn.rollback();
    if (metode === "QRIS") hapusBukti();

    if (error instanceof InputError)
      return res.status(400).json({ success: false, message: error.message });

    console.error(error);
    res.status(500).json({ success: false, message: "Gagal membuat pesanan" });
  } finally {
    conn.release();
  }
});

export default router;
