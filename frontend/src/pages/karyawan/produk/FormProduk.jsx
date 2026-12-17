import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";

const API = "http://localhost:5000";

const inputClass =
  "mt-1 w-full border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-600";

export default function FormProduk() {
  const { kode } = useParams();
  const navigate = useNavigate();
  const editMode = Boolean(kode);

  const [form, setForm] = useState({
    kode_produk: "",
    nama_produk: "",
    kategori: "",
    harga: "",
    stok: "",
  });
  const [file, setFile] = useState(null);
  const [fotoLama, setFotoLama] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Preview foto yang baru dipilih
  const preview = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file],
  );

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  useEffect(() => {
    if (!editMode) return;

    fetch(`${API}/api/produk/${kode}`)
      .then((res) => res.json())
      .then((json) => {
        if (!json.success) return setError(json.message);
        const p = json.data;
        setForm({
          kode_produk: p.kode_produk,
          nama_produk: p.nama_produk || "",
          kategori: p.kategori || "",
          harga: p.harga ?? "",
          stok: p.stok ?? "",
        });
        setFotoLama(p.foto);
      })
      .catch(() => setError("Gagal mengambil data produk."));
  }, [kode, editMode]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append("foto", file);

      const res = await fetch(
        editMode ? `${API}/api/produk/${kode}` : `${API}/api/produk`,
        { method: editMode ? "PUT" : "POST", body: fd },
      );
      const json = await res.json();

      if (!json.success) return setError(json.message);
      navigate("/karyawan/produk");
    } catch (err) {
      console.error(err);
      setError("Gagal menghubungi server. Pastikan backend sudah berjalan.");
    } finally {
      setLoading(false);
    }
  };

  const gambar =
    preview || (fotoLama ? `${API}/uploads/produk/${fotoLama}` : null);

  return (
    <div className="p-6 w-full">
      <h1 className="text-2xl font-bold mb-4">
        {editMode ? "Edit Produk" : "Tambah Produk"}
      </h1>

      <form
        onSubmit={handleSubmit}
        className="w-full bg-white rounded-xl shadow p-6"
      >
        {error && (
          <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Data produk */}
          <div className="lg:col-span-2 grid gap-4 sm:grid-cols-2 content-start">
            <label className="font-medium">
              Kode produk
              <input
                name="kode_produk"
                placeholder="Contoh: PRD001"
                maxLength={20}
                className={`${inputClass} ${editMode ? "bg-gray-100" : ""}`}
                value={form.kode_produk}
                onChange={handleChange}
                readOnly={editMode}
                required
              />
            </label>

            <label className="font-medium">
              Kategori
              <input
                name="kategori"
                placeholder="Kategori"
                maxLength={50}
                className={inputClass}
                value={form.kategori}
                onChange={handleChange}
              />
            </label>

            <label className="font-medium sm:col-span-2">
              Nama produk
              <input
                name="nama_produk"
                placeholder="Nama produk"
                maxLength={100}
                className={inputClass}
                value={form.nama_produk}
                onChange={handleChange}
                required
              />
            </label>

            <label className="font-medium">
              Harga (Rp)
              <input
                type="number"
                name="harga"
                placeholder="0"
                min="0"
                className={inputClass}
                value={form.harga}
                onChange={handleChange}
              />
            </label>

            <label className="font-medium">
              Stok
              <input
                type="number"
                name="stok"
                placeholder="0"
                min="0"
                className={inputClass}
                value={form.stok}
                onChange={handleChange}
              />
            </label>
          </div>

          {/* Foto produk */}
          <div>
            <p className="font-medium">Foto produk</p>
            <label className="mt-1 flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed border-blue-400 bg-blue-50 p-4 hover:bg-blue-100 focus-within:ring-2 focus-within:ring-blue-600">
              {gambar ? (
                <img
                  src={gambar}
                  alt="Foto produk"
                  className="h-56 w-full rounded-lg bg-white object-contain"
                />
              ) : (
                <div className="flex h-56 items-center text-slate-500">
                  Belum ada foto
                </div>
              )}

              <span className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white">
                {gambar ? "Ganti foto" : "Pilih foto"}
              </span>
              <span className="text-center text-sm text-slate-600 break-all">
                {file ? file.name : "Klik di sini untuk memilih gambar"}
              </span>

              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => setFile(e.target.files[0] || null)}
              />
            </label>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3 border-t border-slate-200 pt-4">
          <Link
            to="/karyawan/produk"
            className="px-6 py-3 rounded-lg bg-gray-200 hover:bg-gray-300"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </form>
    </div>
  );
}
