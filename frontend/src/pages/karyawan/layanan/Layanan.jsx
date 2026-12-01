import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API = "http://localhost:5000";

export default function Layanan() {
  const [layanan, setLayanan] = useState([]);
  const [loading, setLoading] = useState(true);

  const ambilData = async () => {
    try {
      const res = await fetch(`${API}/api/layanan`);
      const json = await res.json();
      setLayanan(json.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    ambilData();
  }, []);

  const hapus = async (id) => {
    if (!confirm("Yakin ingin menghapus layanan ini?")) return;

    const res = await fetch(`${API}/api/layanan/${id}`, { method: "DELETE" });
    const json = await res.json();
    alert(json.message);
    if (json.success) ambilData();
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Data Layanan</h1>
        <Link
          to="/karyawan/layanan/tambah"
          className="bg-yellow-400 hover:bg-yellow-500 font-semibold px-4 py-2 rounded-lg"
        >
          + Tambah Layanan
        </Link>
      </div>

      <div className="overflow-x-auto bg-white rounded-xl shadow">
        <table className="w-full text-left">
          <thead className="bg-gray-100 text-sm">
            <tr>
              <th className="p-3">No</th>
              <th className="p-3">Nama Layanan</th>
              <th className="p-3">Harga</th>
              <th className="p-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" className="p-6 text-center text-gray-500">
                  Memuat data...
                </td>
              </tr>
            ) : layanan.length === 0 ? (
              <tr>
                <td colSpan="4" className="p-6 text-center text-gray-500">
                  Belum ada layanan
                </td>
              </tr>
            ) : (
              layanan.map((l, i) => (
                <tr key={l.id_layanan} className="border-t">
                  <td className="p-3">{i + 1}</td>
                  <td className="p-3">{l.nama_layanan}</td>
                  <td className="p-3">
                    Rp {Number(l.harga || 0).toLocaleString("id-ID")}
                  </td>
                  <td className="p-3 space-x-2">
                    <Link
                      to={`/karyawan/layanan/edit/${l.id_layanan}`}
                      className="px-3 py-1 bg-blue-500 text-white rounded"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => hapus(l.id_layanan)}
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
