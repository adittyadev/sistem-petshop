import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API = "http://localhost:5000";

export default function Produk() {
  const [produk, setProduk] = useState([]);
  const [loading, setLoading] = useState(true);

  const ambilData = async () => {
    try {
      const res = await fetch(`${API}/api/produk`);
      const json = await res.json();
      setProduk(json.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    ambilData();
  }, []);

  const hapus = async (kode) => {
    if (!confirm("Yakin ingin menghapus produk ini?")) return;

    const res = await fetch(`${API}/api/produk/${kode}`, { method: "DELETE" });
    const json = await res.json();
    alert(json.message);
    if (json.success) ambilData();
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Data Produk</h1>
        <Link
          to="/karyawan/produk/tambah"
          className="bg-yellow-400 hover:bg-yellow-500 font-semibold px-4 py-2 rounded-lg"
        >
          + Tambah Produk
        </Link>
      </div>

      <div className="overflow-x-auto bg-white rounded-xl shadow">
        <table className="w-full text-left">
          <thead className="bg-gray-100 text-sm">
            <tr>
              <th className="p-3">Kode</th>
              <th className="p-3">Foto</th>
              <th className="p-3">Nama</th>
              <th className="p-3">Kategori</th>
              <th className="p-3">Harga</th>
              <th className="p-3">Stok</th>
              <th className="p-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="p-6 text-center text-gray-500">
                  Memuat data...
                </td>
              </tr>
            ) : produk.length === 0 ? (
              <tr>
                <td colSpan="7" className="p-6 text-center text-gray-500">
                  Belum ada produk
                </td>
              </tr>
            ) : (
              produk.map((p) => (
                <tr key={p.kode_produk} className="border-t">
                  <td className="p-3">{p.kode_produk}</td>
                  <td className="p-3">
                    {p.foto ? (
                      <img
                        src={`${API}/uploads/produk/${p.foto}`}
                        alt={p.nama_produk}
                        className="w-14 h-14 object-cover rounded"
                      />
                    ) : (
                      <div className="w-14 h-14 bg-gray-200 rounded" />
                    )}
                  </td>
                  <td className="p-3">{p.nama_produk}</td>
                  <td className="p-3">{p.kategori}</td>
                  <td className="p-3">
                    Rp {Number(p.harga || 0).toLocaleString("id-ID")}
                  </td>
                  <td className="p-3">{p.stok}</td>
                  <td className="p-3 space-x-2">
                    <Link
                      to={`/karyawan/produk/edit/${p.kode_produk}`}
                      className="px-3 py-1 bg-blue-500 text-white rounded"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => hapus(p.kode_produk)}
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
