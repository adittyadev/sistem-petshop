import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";

const API = "http://localhost:5000";

export default function FormPelanggan() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editMode = Boolean(id);

  const [form, setForm] = useState({
    namapelanggan: "",
    no_hp: "",
    alamat: "",
  });
  const [file, setFile] = useState(null);
  const [fotoLama, setFotoLama] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
      });
  }, [id, editMode]);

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

  const input =
    "w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400";

  return (
    <div className="p-6 max-w-xl">
      <h1 className="text-2xl font-bold mb-4">
        {editMode ? "Edit Pelanggan" : "Tambah Pelanggan"}
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow p-6 space-y-4"
      >
        {error && <p className="text-red-600 text-sm">{error}</p>}

        <input
          name="namapelanggan"
          placeholder="Nama pelanggan"
          maxLength={100}
          className={input}
          value={form.namapelanggan}
          onChange={handleChange}
          required
        />
        <input
          name="no_hp"
          placeholder="No. HP"
          maxLength={20}
          className={input}
          value={form.no_hp}
          onChange={handleChange}
        />
        <input
          name="alamat"
          placeholder="Alamat"
          maxLength={60}
          className={input}
          value={form.alamat}
          onChange={handleChange}
        />

        <div>
          {fotoLama && !file && (
            <img
              src={`${API}/uploads/pelanggan/${fotoLama}`}
              alt="Foto pelanggan"
              className="w-24 h-24 object-cover rounded-full mb-2"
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
            to="/karyawan/pelanggan"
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
