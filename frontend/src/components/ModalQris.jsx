import { useEffect, useRef, useState } from "react";
import { Upload, X } from "lucide-react";

const QRIS_SRC = "/qr.jpeg";

export default function ModalQris({ buka, onTutup, total, bukti, onBukti }) {
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const urlRef = useRef("");

  useEffect(() => {
    if (!buka) return;
    const onKey = (e) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", onKey);
    const lama = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = lama;
    };
  }, [buka, onTutup]);

  useEffect(() => {
    return () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  if (!buka) return null;

  const pilihFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setError("Bukti pembayaran harus berupa gambar JPG atau PNG.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Ukuran gambar maksimal 2 MB.");
      return;
    }
    setError("");

    // Buat preview di sini (event handler), lalu buang URL sebelumnya
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = URL.createObjectURL(file);
    setPreview(urlRef.current);

    onBukti(file);
  };

  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={onTutup}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pembayaran QRIS"
        className="relative w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onTutup}
          aria-label="Tutup"
          className="absolute right-4 top-4 rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
        >
          <X size={20} />
        </button>

        <h3 className="text-lg font-bold text-slate-900">Pembayaran QRIS</h3>
        <p className="mt-1 text-sm text-slate-500">
          Scan kode di bawah, lalu unggah bukti pembayaran.
        </p>

        <div className="mt-4 rounded-2xl border-2 border-dashed border-[#00B2FF]/50 bg-[#F2FAFF] p-3">
          <img
            src={QRIS_SRC}
            alt="QRIS BigBoss Petshop"
            className="mx-auto aspect-square w-full max-w-[16rem] object-contain"
          />
        </div>

        <p className="mt-3 text-center text-sm text-slate-600">
          Total bayar{" "}
          <span className="bb-heading text-lg font-extrabold text-[#0077C8]">
            {total}
          </span>
        </p>

        <label className="mt-4 block cursor-pointer">
          <span className="mb-1.5 block text-sm font-bold text-slate-800">
            Bukti pembayaran
          </span>
          {bukti && preview ? (
            <img
              src={preview}
              alt="Bukti pembayaran"
              className="max-h-48 w-full rounded-xl border object-contain"
            />
          ) : (
            <span className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 py-6 text-sm font-semibold text-slate-500 hover:border-[#00B2FF] hover:text-[#0077C8]">
              <Upload size={18} /> Pilih gambar (maks. 2 MB)
            </span>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png"
            onChange={pilihFile}
            className="hidden"
          />
        </label>

        {bukti && (
          <p className="mt-1 text-center text-xs text-slate-500">
            Klik gambar untuk mengganti.
          </p>
        )}

        {error && (
          <p className="mt-3 text-sm font-semibold text-red-600">{error}</p>
        )}

        <button
          type="button"
          disabled={!bukti}
          onClick={onTutup}
          className="mt-5 w-full rounded-full bg-[#050505] py-3 font-bold text-white transition hover:bg-[#00B2FF] hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
        >
          Simpan Bukti
        </button>
      </div>
    </div>
  );
}
