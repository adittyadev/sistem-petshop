import express from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import db from "../config/database.js";
import { kirimOtp, kirimOtpReset } from "../utils/email.js";

const router = express.Router();

const MAKS_PERCOBAAN = 5;
const JEDA_KIRIM_ULANG = 60; // detik

const buatToken = (user) =>
  jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES || "1d",
  });

const dataUser = (u) => ({
  id: u.id,
  nama_lengkap: u.nama_lengkap,
  email: u.email,
  username: u.username,
  role: u.role,
  pelanggan_id: u.pelanggan_id,
});

const tolak = (res, pesan, status = 400) =>
  res.status(status).json({ success: false, message: pesan });

const buatOtp = () => String(crypto.randomInt(0, 1000000)).padStart(6, "0");

// REGISTER (khusus pelanggan): simpan data sementara, kirim OTP ke email
router.post("/register", async (req, res) => {
  const nama = (req.body.nama_lengkap || "").trim();
  const email = (req.body.email || "").trim().toLowerCase();
  const username = (req.body.username || "").trim();
  const password = req.body.password || "";
  const noHp = (req.body.no_hp || "").trim();
  const alamat = (req.body.alamat || "").trim();

  if (!nama || !email || !username || !password)
    return tolak(res, "Nama, email, username, dan password wajib diisi");
  if (nama.length > 100) return tolak(res, "Nama maksimal 100 karakter");
  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 100)
    return tolak(res, "Format email tidak valid");
  if (!/^[a-zA-Z0-9_.]{3,50}$/.test(username))
    return tolak(
      res,
      "Username 3-50 karakter, hanya huruf, angka, titik, dan underscore",
    );
  if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password))
    return tolak(
      res,
      "Password minimal 8 karakter dan harus mengandung huruf besar, huruf kecil, dan angka",
    );
  if (noHp.length > 20) return tolak(res, "No. HP maksimal 20 karakter");
  if (alamat.length > 60) return tolak(res, "Alamat maksimal 60 karakter");

  try {
    const [ada] = await db.query(
      "SELECT email, username FROM users WHERE email = ? OR username = ?",
      [email, username],
    );
    if (ada.some((u) => u.email === email))
      return tolak(res, "Email sudah terdaftar", 409);
    if (ada.some((u) => u.username === username))
      return tolak(res, "Username sudah dipakai", 409);

    const otp = buatOtp();
    const [hash, otpHash] = await Promise.all([
      bcrypt.hash(password, 10),
      bcrypt.hash(otp, 10),
    ]);

    await db.query(
      `INSERT INTO registrasi_pending
         (email, nama_lengkap, username, no_hp, alamat, password, otp,
          percobaan, kadaluarsa, dikirim_pada)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0, DATE_ADD(NOW(), INTERVAL 5 MINUTE), NOW())
       ON DUPLICATE KEY UPDATE
         nama_lengkap = VALUES(nama_lengkap), username = VALUES(username),
         no_hp = VALUES(no_hp), alamat = VALUES(alamat),
         password = VALUES(password), otp = VALUES(otp), percobaan = 0,
         kadaluarsa = VALUES(kadaluarsa), dikirim_pada = VALUES(dikirim_pada)`,
      [email, nama, username, noHp || null, alamat || null, hash, otpHash],
    );

    try {
      await kirimOtp(email, nama, otp);
    } catch (err) {
      console.error("Gagal kirim email:", err);
      await db.query("DELETE FROM registrasi_pending WHERE email = ?", [email]);
      return tolak(
        res,
        "Gagal mengirim email OTP. Periksa alamat email kamu.",
        500,
      );
    }

    res.json({ success: true, email });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Gagal mendaftar" });
  }
});

// VERIFIKASI OTP: buat akun pelanggan jika kode benar
router.post("/verifikasi-otp", async (req, res) => {
  const email = (req.body.email || "").trim().toLowerCase();
  const otp = String(req.body.otp || "").trim();

  if (!email || !otp) return tolak(res, "Email dan kode OTP wajib diisi");

  const conn = await db.getConnection();
  try {
    const [rows] = await conn.query(
      "SELECT *, kadaluarsa < NOW() AS habis FROM registrasi_pending WHERE email = ?",
      [email],
    );
    const p = rows[0];

    if (!p)
      return tolak(
        res,
        "Data pendaftaran tidak ditemukan, silakan daftar ulang",
      );
    if (p.habis)
      return tolak(res, "Kode OTP sudah kedaluwarsa. Kirim ulang kode.");
    if (p.percobaan >= MAKS_PERCOBAAN)
      return tolak(
        res,
        "Terlalu banyak percobaan. Kirim ulang kode baru.",
        429,
      );

    const cocok = await bcrypt.compare(otp, p.otp);
    if (!cocok) {
      await conn.query(
        "UPDATE registrasi_pending SET percobaan = percobaan + 1 WHERE email = ?",
        [email],
      );
      return tolak(res, "Kode OTP salah");
    }

    await conn.beginTransaction();

    const [pel] = await conn.query(
      "INSERT INTO pelanggan (namapelanggan, no_hp, alamat) VALUES (?, ?, ?)",
      [p.nama_lengkap, p.no_hp, p.alamat],
    );
    await conn.query(
      `INSERT INTO users (nama_lengkap, email, username, password, role, pelanggan_id)
       VALUES (?, ?, ?, ?, 'pelanggan', ?)`,
      [p.nama_lengkap, p.email, p.username, p.password, pel.insertId],
    );
    await conn.query("DELETE FROM registrasi_pending WHERE email = ?", [email]);

    await conn.commit();

    res.status(201).json({ success: true, message: "Akun berhasil dibuat" });
  } catch (error) {
    await conn.rollback();

    if (error.code === "ER_DUP_ENTRY")
      return tolak(
        res,
        "Email atau username sudah dipakai, silakan daftar ulang",
        409,
      );

    console.error(error);
    res.status(500).json({ success: false, message: "Gagal verifikasi" });
  } finally {
    conn.release();
  }
});

// KIRIM ULANG OTP
router.post("/kirim-ulang-otp", async (req, res) => {
  try {
    const email = (req.body.email || "").trim().toLowerCase();

    const [rows] = await db.query(
      `SELECT *, TIMESTAMPDIFF(SECOND, dikirim_pada, NOW()) AS selang
       FROM registrasi_pending WHERE email = ?`,
      [email],
    );
    const p = rows[0];

    if (!p)
      return tolak(
        res,
        "Data pendaftaran tidak ditemukan, silakan daftar ulang",
      );
    if (p.selang < JEDA_KIRIM_ULANG)
      return tolak(
        res,
        `Tunggu ${JEDA_KIRIM_ULANG - p.selang} detik sebelum kirim ulang`,
        429,
      );

    const otp = buatOtp();
    const otpHash = await bcrypt.hash(otp, 10);

    await db.query(
      `UPDATE registrasi_pending
         SET otp = ?, percobaan = 0,
             kadaluarsa = DATE_ADD(NOW(), INTERVAL 5 MINUTE), dikirim_pada = NOW()
       WHERE email = ?`,
      [otpHash, email],
    );

    await kirimOtp(email, p.nama_lengkap, otp);
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengirim email OTP" });
  }
});

// LUPA PASSWORD: kirim OTP ke email (juga dipakai untuk kirim ulang)
router.post("/lupa-password", async (req, res) => {
  const email = (req.body.email || "").trim().toLowerCase();

  if (!/^\S+@\S+\.\S+$/.test(email))
    return tolak(res, "Format email tidak valid");

  try {
    const [users] = await db.query(
      "SELECT nama_lengkap FROM users WHERE email = ?",
      [email],
    );

    // Email tidak terdaftar: tetap balas sukses agar email orang lain tidak bisa ditebak
    if (users.length) {
      const [cd] = await db.query(
        "SELECT TIMESTAMPDIFF(SECOND, dikirim_pada, NOW()) AS selang FROM reset_password WHERE email = ?",
        [email],
      );
      if (cd[0] && cd[0].selang < JEDA_KIRIM_ULANG)
        return tolak(
          res,
          `Tunggu ${JEDA_KIRIM_ULANG - cd[0].selang} detik sebelum kirim ulang`,
          429,
        );

      const otp = buatOtp();
      const otpHash = await bcrypt.hash(otp, 10);

      await db.query(
        `INSERT INTO reset_password (email, otp, percobaan, kadaluarsa, dikirim_pada)
         VALUES (?, ?, 0, DATE_ADD(NOW(), INTERVAL 5 MINUTE), NOW())
         ON DUPLICATE KEY UPDATE
           otp = VALUES(otp), percobaan = 0,
           kadaluarsa = VALUES(kadaluarsa), dikirim_pada = VALUES(dikirim_pada)`,
        [email, otpHash],
      );

      try {
        await kirimOtpReset(email, users[0].nama_lengkap, otp);
      } catch (err) {
        console.error("Gagal kirim email:", err.code, err.message);
        await db.query("DELETE FROM reset_password WHERE email = ?", [email]);
        return tolak(res, "Gagal mengirim email OTP. Coba lagi nanti.", 500);
      }
    }

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal memproses permintaan" });
  }
});

// RESET PASSWORD: cek OTP, simpan password baru
router.post("/reset-password", async (req, res) => {
  const email = (req.body.email || "").trim().toLowerCase();
  const otp = String(req.body.otp || "").trim();
  const password = req.body.password || "";

  if (!email || !otp || !password)
    return tolak(res, "Email, kode OTP, dan password baru wajib diisi");
  if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password))
    return tolak(
      res,
      "Password minimal 8 karakter dan harus mengandung huruf besar, huruf kecil, dan angka",
    );

  try {
    const [rows] = await db.query(
      "SELECT *, kadaluarsa < NOW() AS habis FROM reset_password WHERE email = ?",
      [email],
    );
    const r = rows[0];

    if (!r)
      return tolak(res, "Permintaan reset tidak ditemukan, minta kode baru");
    if (r.habis)
      return tolak(res, "Kode OTP sudah kedaluwarsa. Kirim ulang kode.");
    if (r.percobaan >= MAKS_PERCOBAAN)
      return tolak(
        res,
        "Terlalu banyak percobaan. Kirim ulang kode baru.",
        429,
      );

    const cocok = await bcrypt.compare(otp, r.otp);
    if (!cocok) {
      await db.query(
        "UPDATE reset_password SET percobaan = percobaan + 1 WHERE email = ?",
        [email],
      );
      return tolak(res, "Kode OTP salah");
    }

    const hash = await bcrypt.hash(password, 10);
    await db.query("UPDATE users SET password = ? WHERE email = ?", [
      hash,
      email,
    ]);
    await db.query("DELETE FROM reset_password WHERE email = ?", [email]);

    res.json({ success: true, message: "Password berhasil diubah" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengubah password" });
  }
});

// LOGIN (username atau email)
router.post("/login", async (req, res) => {
  try {
    const identifier = (req.body.identifier || "").trim();
    const password = req.body.password || "";

    if (!identifier || !password)
      return res.status(400).json({
        success: false,
        message: "Username/email dan password wajib diisi",
      });

    const [rows] = await db.query(
      "SELECT * FROM users WHERE username = ? OR email = ? LIMIT 1",
      [identifier, identifier.toLowerCase()],
    );
    const user = rows[0];

    const cocok =
      user && user.password && (await bcrypt.compare(password, user.password));

    if (!cocok)
      return res.status(401).json({
        success: false,
        message: "Username/email atau password salah",
      });

    res.json({
      success: true,
      message: "Login berhasil",
      token: buatToken(user),
      user: dataUser(user),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Gagal login" });
  }
});

export default router;
