import "dotenv/config";
import bcrypt from "bcryptjs";
import db from "../config/database.js";

const [nama, username, email, password, role = "karyawan"] =
  process.argv.slice(2);

if (!nama || !username || !email || !password) {
  console.log(
    'Pemakaian: node scripts/buatUser.js "Nama Lengkap" username email password [karyawan|pimpinan]',
  );
  process.exit(1);
}

if (!["karyawan", "pimpinan"].includes(role)) {
  console.log("Role harus karyawan atau pimpinan");
  process.exit(1);
}

try {
  const hash = await bcrypt.hash(password, 10);
  await db.query(
    `INSERT INTO users (nama_lengkap, email, username, password, role)
     VALUES (?, ?, ?, ?, ?)`,
    [nama, email.toLowerCase(), username, hash, role],
  );
  console.log(`Akun ${role} "${username}" berhasil dibuat`);
} catch (error) {
  console.error(
    error.code === "ER_DUP_ENTRY"
      ? "Username atau email sudah dipakai"
      : error.message,
  );
} finally {
  process.exit(0);
}
