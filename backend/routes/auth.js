import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../config/database.js";

const router = express.Router();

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

// REGISTER (khusus pelanggan)
router.post("/register", async (req, res) => {
  const nama = (req.body.nama_lengkap || "").trim();
  const email = (req.body.email || "").trim().toLowerCase();
  const username = (req.body.username || "").trim();
  const password = req.body.password || "";
  const noHp = (req.body.no_hp || "").trim();
  const alamat = (req.body.alamat || "").trim();

  const tolak = (pesan, status = 400) =>
    res.status(status).json({ success: false, message: pesan });

  if (!nama || !email || !username || !password)
    return tolak("Nama, email, username, dan password wajib diisi");
  if (nama.length > 100) return tolak("Nama maksimal 100 karakter");
  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 100)
    return tolak("Format email tidak valid");
  if (!/^[a-zA-Z0-9_.]{3,50}$/.test(username))
    return tolak(
      "Username 3-50 karakter, hanya huruf, angka, titik, dan underscore",
    );
  if (password.length < 8) return tolak("Password minimal 8 karakter");
  if (noHp.length > 20) return tolak("No. HP maksimal 20 karakter");
  if (alamat.length > 60) return tolak("Alamat maksimal 60 karakter");

  const conn = await db.getConnection();
  try {
    const [ada] = await conn.query(
      "SELECT email, username FROM users WHERE email = ? OR username = ?",
      [email, username],
    );
    if (ada.some((u) => u.email === email))
      return tolak("Email sudah terdaftar", 409);
    if (ada.some((u) => u.username === username))
      return tolak("Username sudah dipakai", 409);

    const hash = await bcrypt.hash(password, 10);

    await conn.beginTransaction();

    const [pel] = await conn.query(
      "INSERT INTO pelanggan (namapelanggan, no_hp, alamat) VALUES (?, ?, ?)",
      [nama, noHp || null, alamat || null],
    );

    const [usr] = await conn.query(
      `INSERT INTO users (nama_lengkap, email, username, password, role, pelanggan_id)
       VALUES (?, ?, ?, ?, 'pelanggan', ?)`,
      [nama, email, username, hash, pel.insertId],
    );

    await conn.commit();

    const user = {
      id: usr.insertId,
      nama_lengkap: nama,
      email,
      username,
      role: "pelanggan",
      pelanggan_id: pel.insertId,
    };

    res.status(201).json({
      success: true,
      message: "Pendaftaran berhasil",
      token: buatToken(user),
      user: dataUser(user),
    });
  } catch (error) {
    await conn.rollback();

    if (error.code === "ER_DUP_ENTRY")
      return tolak("Email atau username sudah dipakai", 409);

    console.error(error);
    res.status(500).json({ success: false, message: "Gagal mendaftar" });
  } finally {
    conn.release();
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
