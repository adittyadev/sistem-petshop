import jwt from "jsonwebtoken";

export const verifikasiToken = (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token)
    return res
      .status(401)
      .json({ success: false, message: "Silakan login terlebih dahulu" });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Sesi berakhir, silakan login kembali",
    });
  }
};

export const izinkan =
  (...roles) =>
  (req, res, next) =>
    roles.includes(req.user?.role)
      ? next()
      : res
          .status(403)
          .json({ success: false, message: "Anda tidak memiliki akses" });

// Karyawan: semua modul operasional
export const hanyaKaryawan = [verifikasiToken, izinkan("karyawan")];

// Karyawan dan pimpinan: laporan
export const laporanAkses = [verifikasiToken, izinkan("karyawan", "pimpinan")];

// Pelanggan: data miliknya sendiri
export const hanyaPelanggan = [verifikasiToken, izinkan("pelanggan")];

// GET boleh publik, selain GET hanya karyawan
export const publikBaca = (req, res, next) =>
  req.method === "GET"
    ? next()
    : verifikasiToken(req, res, () => izinkan("karyawan")(req, res, next));
