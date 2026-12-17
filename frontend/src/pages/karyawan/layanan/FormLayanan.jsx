import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";

const API = "http://localhost:5000";

const kelasInput =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/25 disabled:bg-slate-100";

const rupiah = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);

function Label({ htmlFor, wajib, info, children }) {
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

export default function FormLayanan() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editMode = Boolean(id);

  const [form, setForm] = useState({ nama_layanan: "", harga: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [memuat, setMemuat] = useState(editMode);

  // Ambil data saat mode edit
  useEffect(() => {
    if (!editMode) return;

    fetch(`${API}/api/layanan/${id}`)
      .then((res) => res.json())
      .then((json) => {
        if (!json.success) return setError(json.message);
        setForm({
          nama_layanan: json.data.nama_layanan || "",
          harga: json.data.harga ?? "",
        });
      })
      .catch(() =>
        setError("Gagal memuat data. Pastikan backend sudah berjalan."),
      )
      .finally(() => setMemuat(false));
  }, [id, editMode]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(
        editMode ? `${API}/api/layanan/${id}` : `${API}/api/layanan`,
        {
          method: editMode ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            nama_layanan: form.nama_layanan.trim(),
          }),
        },
      );
      const json = await res.json();

      if (!json.success) return setError(json.message);
      navigate("/karyawan/layanan");
    } catch (err) {
      console.error(err);
      setError("Gagal menghubungi server. Pastikan backend sudah berjalan.");
    } finally {
      setLoading(false);
    }
  };

  const hargaAngka = Number(form.harga);
  const tampilkanHarga = form.harga !== "" && hargaAngka >= 0;

  return (
    <div className="w-full p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          {editMode ? "Edit Layanan" : "Tambah Layanan"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {editMode
            ? "Perbarui nama atau harga layanan."
            : "Isi data layanan baru. Kolom bertanda * wajib diisi."}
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

        <div className="grid gap-5 p-6 md:grid-cols-[2fr_1fr] lg:p-8">
          <div>
            <Label
              htmlFor="nama_layanan"
              wajib
              info={`${form.nama_layanan.length}/255`}
            >
              Nama layanan
            </Label>
            <input
              id="nama_layanan"
              name="nama_layanan"
              placeholder="Contoh: Grooming Kucing"
              maxLength={255}
              autoComplete="off"
              className={kelasInput}
              value={form.nama_layanan}
              onChange={handleChange}
              disabled={memuat}
              required
            />
          </div>

          <div>
            <Label
              htmlFor="harga"
              info={tampilkanHarga ? rupiah(hargaAngka) : undefined}
            >
              Harga
            </Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                Rp
              </span>
              <input
                id="harga"
                name="harga"
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                placeholder="0"
                className={`${kelasInput} pl-10`}
                value={form.harga}
                onChange={handleChange}
                disabled={memuat}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-200 px-6 py-4 sm:flex-row sm:justify-end lg:px-8">
          <Link
            to="/karyawan/layanan"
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
                : "Simpan layanan"}
          </button>
        </div>
      </form>
    </div>
  );
}
