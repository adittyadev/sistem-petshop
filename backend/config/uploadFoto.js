// Simpan sebagai: config/uploadFoto.js
import multer from "multer";
import path from "path";
import fs from "fs";

// Folder yang sama dengan foto pelanggan (dilayani sebagai /uploads/pelanggan)
export const FOLDER_FOTO = path.resolve("uploads", "pelanggan");
fs.mkdirSync(FOLDER_FOTO, { recursive: true });

const TIPE = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const upload = multer({
  storage: multer.diskStorage({
    destination: FOLDER_FOTO,
    filename: (req, file, cb) =>
      cb(null, `profil-${req.user.id}-${Date.now()}${TIPE[file.mimetype]}`),
  }),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  fileFilter: (req, file, cb) => {
    if (!TIPE[file.mimetype]) return cb(new Error("FORMAT_FOTO"));
    cb(null, true);
  },
}).single("foto");

// Dibungkus agar error upload dikirim sebagai JSON, bukan halaman error Express
export default function uploadFoto(req, res, next) {
  upload(req, res, (err) => {
    if (!err) return next();

    let pesan = "Gagal mengunggah foto";
    if (err.code === "LIMIT_FILE_SIZE") pesan = "Ukuran foto maksimal 2 MB";
    else if (err.message === "FORMAT_FOTO")
      pesan = "Foto harus berformat JPG, PNG, atau WebP";

    res.status(400).json({ success: false, message: pesan });
  });
}
