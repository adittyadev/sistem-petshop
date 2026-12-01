import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";

const API = "http://localhost:5000";

export default function FormLayanan() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editMode = Boolean(id);

  const [form, setForm] = useState({ nama_layanan: "", harga: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
      });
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
          body: JSON.stringify(form),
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

  const input =
    "w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400";

  return (
    <div className="p-6 max-w-xl">
      <h1 className="text-2xl font-bold mb-4">
        {editMode ? "Edit Layanan" : "Tambah Layanan"}
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow p-6 space-y-4"
      >
        {error && <p className="text-red-600 text-sm">{error}</p>}

        <input
          name="nama_layanan"
          placeholder="Nama layanan (contoh: Grooming Kucing)"
          maxLength={255}
          className={input}
          value={form.nama_layanan}
          onChange={handleChange}
          required
        />
        <input
          type="number"
          name="harga"
          placeholder="Harga"
          min="0"
          className={input}
          value={form.harga}
          onChange={handleChange}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Link
            to="/karyawan/layanan"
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
