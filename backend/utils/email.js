import nodemailer from "nodemailer";

const kirim = (tujuan, subjek, judul, nama, kode) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });

  return transporter.sendMail({
    from: `"BigBoss Petshop" <${process.env.EMAIL_USER}>`,
    to: tujuan,
    subject: subjek,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:420px;margin:auto">
        <h2>Halo, ${nama}!</h2>
        <p>${judul}</p>
        <p style="font-size:32px;font-weight:bold;letter-spacing:8px;margin:16px 0">${kode}</p>
        <p>Kode berlaku 5 menit. Jangan bagikan kode ini ke siapa pun.</p>
      </div>`,
  });
};

export const kirimOtp = (tujuan, nama, kode) =>
  kirim(
    tujuan,
    "Kode verifikasi pendaftaran BigBoss Petshop",
    "Gunakan kode berikut untuk menyelesaikan pendaftaran:",
    nama,
    kode,
  );

export const kirimOtpReset = (tujuan, nama, kode) =>
  kirim(
    tujuan,
    "Kode reset password BigBoss Petshop",
    "Gunakan kode berikut untuk mengatur ulang password kamu:",
    nama,
    kode,
  );
