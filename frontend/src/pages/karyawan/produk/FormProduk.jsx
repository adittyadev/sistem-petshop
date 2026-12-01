import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";

const API = "http://localhost:5000";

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
      });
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

  const input =
    "w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400";

  return (
    <div className="p-6 max-w-xl">
      <h1 className="text-2xl font-bold mb-4">
        {editMode ? "Edit Produk" : "Tambah Produk"}
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow p-6 space-y-4"
      >
        {error && <p className="text-red-600 text-sm">{error}</p>}

        <input
          name="kode_produk"
          placeholder="Kode produk (contoh: PRD001)"
          maxLength={20}
          className={`${input} ${editMode ? "bg-gray-100" : ""}`}
          value={form.kode_produk}
          onChange={handleChange}
          readOnly={editMode}
          required
        />
        <input
          name="nama_produk"
          placeholder="Nama produk"
          maxLength={100}
          className={input}
          value={form.nama_produk}
          onChange={handleChange}
          required
        />
        <input
          name="kategori"
          placeholder="Kategori"
          maxLength={50}
          className={input}
          value={form.kategori}
          onChange={handleChange}
        />
        <div className="flex gap-3">
          <input
            type="number"
            name="harga"
            placeholder="Harga"
            min="0"
            className={input}
            value={form.harga}
            onChange={handleChange}
          />
          <input
            type="number"
            name="stok"
            placeholder="Stok"
            min="0"
            className={input}
            value={form.stok}
            onChange={handleChange}
          />
        </div>

        <div>
          {fotoLama && !file && (
            <img
              src={`${API}/uploads/produk/${fotoLama}`}
              alt="Foto produk"
              className="w-24 h-24 object-cover rounded mb-2"
            />
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files[0])}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Link
            to="/karyawan/produk"
            className="px-4 py-2 rounded-lg bg-gray-200"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-yellow-400 font-semibold disabled:opacity-50"
          >
            {loading ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </form>
    </div>
  );
}
