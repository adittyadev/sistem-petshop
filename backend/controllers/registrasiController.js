import bcrypt from "bcryptjs";
import crypto from "crypto";
import db from "../config/database.js";
import { kirimOtp } from "../utils/email.js";

const POLA_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
const MAKS_PERCOBAAN = 5;
const JEDA_KIRIM_ULANG = 60; // detik

const buatOtp = () => String(crypto.randomInt(0, 1000000)).padStart(6, "0");

export const register = async (req, res) => {
  try {
    const { nama_lengkap, email, username, no_hp, alamat, password } = req.body;

    if (!nama_lengkap || !email || !username || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Data wajib belum lengkap" });
    }
    if (!POLA_PASSWORD.test(password)) {
      return res.status(400).json({
        success: false,
        message:
          "Password minimal 8 karakter dan harus mengandung huruf besar, huruf kecil, dan angka",
      });
    }

    const [dup] = await db.query(
      "SELECT email FROM users WHERE email = ? OR username = ? LIMIT 1",
      [email, username],
    );
    if (dup.length) {
      return res.status(409).json({
        success: false,
        message:
          dup[0].email === email
            ? "Email sudah terdaftar"
            : "Username sudah dipakai",
      });
    }

    const otp = buatOtp();
    const [passHash, otpHash] = await Promise.all([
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
      [
        email,
        nama_lengkap,
        username,
        no_hp || null,
        alamat || null,
        passHash,
        otpHash,
      ],
    );

    try {
      await kirimOtp(email, nama_lengkap, otp);
    } catch (err) {
      console.error("Gagal kirim email:", err);
      await db.query("DELETE FROM registrasi_pending WHERE email = ?", [email]);
      return res.status(500).json({
        success: false,
        message: "Gagal mengirim email OTP. Periksa alamat email kamu.",
      });
    }

    res.json({ success: true, email });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ success: false, message: "Terjadi kesalahan server" });
  }
};

export const verifikasiOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const [rows] = await db.query(
      "SELECT *, kadaluarsa < NOW() AS habis FROM registrasi_pending WHERE email = ?",
      [email],
    );
    const p = rows[0];

    if (!p) {
      return res.status(400).json({
        success: false,
        message: "Data pendaftaran tidak ditemukan, silakan daftar ulang",
      });
    }
    if (p.habis) {
      return res.status(400).json({
        success: false,
        message: "Kode OTP sudah kedaluwarsa. Kirim ulang kode.",
      });
    }
    if (p.percobaan >= MAKS_PERCOBAAN) {
      return res.status(429).json({
        success: false,
        message: "Terlalu banyak percobaan. Kirim ulang kode baru.",
      });
    }

    const cocok = await bcrypt.compare(String(otp), p.otp);
    if (!cocok) {
      await db.query(
        "UPDATE registrasi_pending SET percobaan = percobaan + 1 WHERE email = ?",
        [email],
      );
      return res
        .status(400)
        .json({ success: false, message: "Kode OTP salah" });
    }

    const conn = await db.getConnection();
    try {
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
      await conn.query("DELETE FROM registrasi_pending WHERE email = ?", [
        email,
      ]);

      await conn.commit();
    } catch (err) {
      await conn.rollback();
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
          success: false,
          message: "Email atau username sudah dipakai, silakan daftar ulang",
        });
      }
      throw err;
    } finally {
      conn.release();
    }

    res.json({ success: true, message: "Akun berhasil dibuat" });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ success: false, message: "Terjadi kesalahan server" });
  }
};

export const kirimUlangOtp = async (req, res) => {
  try {
    const { email } = req.body;

    const [rows] = await db.query(
      "SELECT *, TIMESTAMPDIFF(SECOND, dikirim_pada, NOW()) AS selang FROM registrasi_pending WHERE email = ?",
      [email],
    );
    const p = rows[0];

    if (!p) {
      return res.status(400).json({
        success: false,
        message: "Data pendaftaran tidak ditemukan, silakan daftar ulang",
      });
    }
    if (p.selang < JEDA_KIRIM_ULANG) {
      return res.status(429).json({
        success: false,
        message: `Tunggu ${JEDA_KIRIM_ULANG - p.selang} detik sebelum kirim ulang`,
      });
    }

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
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengirim email OTP" });
  }
};
