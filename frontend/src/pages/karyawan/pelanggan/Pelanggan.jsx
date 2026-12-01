import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API = "http://localhost:5000";

export default function Pelanggan() {
  const [pelanggan, setPelanggan] = useState([]);
  const [loading, setLoading] = useState(true);

  const ambilData = async () => {
    try {
      const res = await fetch(`${API}/api/pelanggan`);
      const json = await res.json();
      setPelanggan(json.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    ambilData();
  }, []);

  const hapus = async (id) => {
    if (!confirm("Yakin ingin menghapus pelanggan ini?")) return;

    const res = await fetch(`${API}/api/pelanggan/${id}`, {
      method: "DELETE",
    });
    const json = await res.json();
    alert(json.message);
    if (json.success) ambilData();
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Data Pelanggan</h1>
        <Link
          to="/karyawan/pelanggan/tambah"
          className="bg-yellow-400 hover:bg-yellow-500 font-semibold px-4 py-2 rounded-lg"
        >
          + Tambah Pelanggan
        </Link>
      </div>

      <div className="overflow-x-auto bg-white rounded-xl shadow">
        <table className="w-full text-left">
          <thead className="bg-gray-100 text-sm">
            <tr>
              <th className="p-3">No</th>
              <th className="p-3">Foto</th>
              <th className="p-3">Nama</th>
              <th className="p-3">No. HP</th>
              <th className="p-3">Alamat</th>
              <th className="p-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="p-6 text-center text-gray-500">
                  Memuat data...
                </td>
              </tr>
            ) : pelanggan.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-6 text-center text-gray-500">
                  Belum ada pelanggan
                </td>
              </tr>
            ) : (
              pelanggan.map((p, i) => (
                <tr key={p.idpelanggan} className="border-t">
                  <td className="p-3">{i + 1}</td>
                  <td className="p-3">
                    {p.foto ? (
                      <img
                        src={`${API}/uploads/pelanggan/${p.foto}`}
                        alt={p.namapelanggan}
                        className="w-14 h-14 object-cover rounded-full"
                      />
                    ) : (
                      <div className="w-14 h-14 bg-gray-200 rounded-full" />
                    )}
                  </td>
                  <td className="p-3">{p.namapelanggan}</td>
                  <td className="p-3">{p.no_hp}</td>
                  <td className="p-3">{p.alamat}</td>
                  <td className="p-3 space-x-2">
                    <Link
                      to={`/karyawan/pelanggan/edit/${p.idpelanggan}`}
                      className="px-3 py-1 bg-blue-500 text-white rounded"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => hapus(p.idpelanggan)}
                      className="px-3 py-1 bg-red-500 text-white rounded"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
