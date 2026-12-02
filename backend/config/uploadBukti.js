import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const folderBukti = path.join(__dirname, "../uploads/bukti");

// Buat folder otomatis jika belum tersedia
if (!fs.existsSync(folderBukti)) {
  fs.mkdirSync(folderBukti, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, folderBukti),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `bukti-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (["image/jpeg", "image/png"].includes(file.mimetype)) cb(null, true);
  else cb(new Error("Bukti pembayaran harus berupa gambar JPG atau PNG"));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 },
}).single("bukti_pembayaran");

// Bungkus supaya error multer dibalas JSON (bukan halaman HTML)
export default function uploadBukti(req, res, next) {
  upload(req, res, (err) => {
    if (!err) return next();

    const pesan =
      err.code === "LIMIT_FILE_SIZE"
        ? "Ukuran bukti pembayaran maksimal 2 MB"
        : err.message;

    res.status(400).json({ success: false, message: pesan });
  });
}
