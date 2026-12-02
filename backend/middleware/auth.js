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
    res
      .status(401)
      .json({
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

// Hanya karyawan dan pimpinan
export const staff = [verifikasiToken, izinkan("karyawan", "pimpinan")];

// GET boleh publik, selain GET hanya staff
export const publikBaca = (req, res, next) =>
  req.method === "GET"
    ? next()
    : verifikasiToken(req, res, () =>
        izinkan("karyawan", "pimpinan")(req, res, next),
      );
