import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Camera, Trash2, User } from "lucide-react";

const API = "http://localhost:5000";
const MAKS_FOTO_MB = 2;

const kelasInput =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/25 disabled:bg-slate-100";

function Label({ htmlFor, wajib, children, info }) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between">
      <label htmlFor={htmlFor} className="text-sm font-semibold text-slate-700">
        {children}
        {wajib && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {info && <span className="text-xs text-slate-400">{info}</span>}
    </div>
  );
}

export default function FormPelanggan() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editMode = Boolean(id);
  const inputFileRef = useRef(null);

  const [form, setForm] = useState({
    namapelanggan: "",
    no_hp: "",
    alamat: "",
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [fotoLama, setFotoLama] = useState(null);
  const [error, setError] = useState("");
  const [errorFoto, setErrorFoto] = useState("");
  const [loading, setLoading] = useState(false);
  const [memuat, setMemuat] = useState(editMode);

  // Ambil data saat mode edit
  useEffect(() => {
    if (!editMode) return;

    fetch(`${API}/api/pelanggan/${id}`)
      .then((res) => res.json())
      .then((json) => {
        if (!json.success) return setError(json.message);
        const p = json.data;
        setForm({
          namapelanggan: p.namapelanggan || "",
          no_hp: p.no_hp || "",
          alamat: p.alamat || "",
        });
        setFotoLama(p.foto);
      })
      .catch(() =>
        setError("Gagal memuat data. Pastikan backend sudah berjalan."),
      )
      .finally(() => setMemuat(false));
  }, [id, editMode]);

  // Buat & bersihkan URL preview foto baru
  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleChange = (e) => {
    let { name, value } = e.target;
    // No. HP: hanya angka, spasi, +, dan -
    if (name === "no_hp") value = value.replace(/[^0-9+\-\s]/g, "");
    setForm({ ...form, [name]: value });
  };

  const handleFile = (e) => {
    const f = e.target.files[0];
    setErrorFoto("");
    if (!f) return;

    if (!f.type.startsWith("image/")) {
      setErrorFoto("File harus berupa gambar (JPG, PNG, atau WebP).");
      e.target.value = "";
      return;
    }
    if (f.size > MAKS_FOTO_MB * 1024 * 1024) {
      setErrorFoto(`Ukuran foto maksimal ${MAKS_FOTO_MB} MB.`);
      e.target.value = "";
      return;
    }
    setFile(f);
  };

  const hapusFileBaru = () => {
    setFile(null);
    setErrorFoto("");
    if (inputFileRef.current) inputFileRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v.trim()));
      if (file) fd.append("foto", file);

      const res = await fetch(
        editMode ? `${API}/api/pelanggan/${id}` : `${API}/api/pelanggan`,
        { method: editMode ? "PUT" : "POST", body: fd },
      );
      const json = await res.json();

      if (!json.success) return setError(json.message);
      navigate("/karyawan/pelanggan");
    } catch (err) {
      console.error(err);
      setError("Gagal menghubungi server. Pastikan backend sudah berjalan.");
    } finally {
      setLoading(false);
    }
  };

  const fotoTampil =
    preview || (fotoLama ? `${API}/uploads/pelanggan/${fotoLama}` : null);

  return (
    <div className="w-full p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          {editMode ? "Edit Pelanggan" : "Tambah Pelanggan"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {editMode
            ? "Perbarui data pelanggan di bawah ini."
            : "Isi data pelanggan baru. Kolom bertanda * wajib diisi."}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="w-full rounded-xl bg-white shadow-sm ring-1 ring-slate-200"
      >
        {error && (
          <div
            role="alert"
            className="mx-6 mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700 lg:mx-8"
          >
            {error}
          </div>
        )}

        <div className="grid gap-8 p-6 lg:grid-cols-[240px_1fr] lg:p-8">
          {/* Kolom foto */}
          <div>
            <Label>Foto pelanggan</Label>

            <div className="mx-auto grid aspect-square w-48 place-items-center overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200 lg:w-full lg:max-w-[200px]">
              {fotoTampil ? (
                <img
                  src={fotoTampil}
                  alt="Foto pelanggan"
                  className="h-full w-full object-cover"
                />
              ) : (
                <User size={64} className="text-slate-300" />
              )}
            </div>

            <div className="mt-4 flex flex-col items-center gap-2 lg:items-start">
              <input
                ref={inputFileRef}
                id="foto"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFile}
                className="sr-only"
              />
              <label
                htmlFor="foto"
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-within:ring-4 focus-within:ring-yellow-400/25"
              >
                <Camera size={16} />
                {fotoTampil ? "Ganti foto" : "Pilih foto"}
              </label>

              {file && (
                <button
                  type="button"
                  onClick={hapusFileBaru}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600 hover:underline"
                >
                  <Trash2 size={14} />
                  Batalkan foto baru
                </button>
              )}

              <p className="text-xs text-slate-400">
                JPG, PNG, atau WebP. Maksimal {MAKS_FOTO_MB} MB.
              </p>
              {errorFoto && (
                <p className="text-xs font-medium text-red-600">{errorFoto}</p>
              )}
            </div>
          </div>

          {/* Kolom data */}
          <div className="grid content-start gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <Label htmlFor="namapelanggan" wajib>
                Nama pelanggan
              </Label>
              <input
                id="namapelanggan"
                name="namapelanggan"
                placeholder="Contoh: Budi Santoso"
                maxLength={100}
                autoComplete="off"
                className={kelasInput}
                value={form.namapelanggan}
                onChange={handleChange}
                disabled={memuat}
                required
              />
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="no_hp">No. HP</Label>
              <input
                id="no_hp"
                name="no_hp"
                type="tel"
                inputMode="tel"
                placeholder="Contoh: 081234567890"
                maxLength={20}
                autoComplete="off"
                className={kelasInput}
                value={form.no_hp}
                onChange={handleChange}
                disabled={memuat}
              />
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="alamat" info={`${form.alamat.length}/60`}>
                Alamat
              </Label>
              <textarea
                id="alamat"
                name="alamat"
                rows={4}
                placeholder="Jalan, nomor rumah, kelurahan, kota"
                maxLength={60}
                className={`${kelasInput} resize-none`}
                value={form.alamat}
                onChange={handleChange}
                disabled={memuat}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-200 px-6 py-4 sm:flex-row sm:justify-end lg:px-8">
          <Link
            to="/karyawan/pelanggan"
            className="rounded-lg bg-slate-100 px-5 py-2.5 text-center font-semibold text-slate-700 transition hover:bg-slate-200"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={loading || memuat}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-yellow-400 px-5 py-2.5 font-semibold text-slate-900 transition hover:bg-yellow-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-yellow-400/40 disabled:opacity-50"
          >
            {loading && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            )}
            {loading
              ? "Menyimpan..."
              : editMode
                ? "Simpan perubahan"
                : "Simpan pelanggan"}
          </button>
        </div>
      </form>
    </div>
  );
}
