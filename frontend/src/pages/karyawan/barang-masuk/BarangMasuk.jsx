import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API = "http://localhost:5000";

const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
const tanggalID = (t) =>
  t ? new Date(t + "T00:00:00").toLocaleDateString("id-ID") : "-";

export default function BarangMasuk() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const ambilData = async () => {
    try {
      const res = await fetch(`${API}/api/barang-masuk`);
      const json = await res.json();
      setData(json.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    ambilData();
  }, []);

  const hapus = async (kode) => {
    if (
      !confirm(
        "Hapus barang masuk ini? Stok produk akan dikurangi sesuai sisa barang.",
      )
    )
      return;

    const res = await fetch(`${API}/api/barang-masuk/${kode}`, {
      method: "DELETE",
    });
    const json = await res.json();
    alert(json.message);
    if (json.success) ambilData();
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Barang Masuk</h1>
        <Link
          to="/karyawan/barang-masuk/tambah"
          className="bg-yellow-400 hover:bg-yellow-500 font-semibold px-4 py-2 rounded-lg"
        >
          + Tambah Barang Masuk
        </Link>
      </div>

      <div className="overflow-x-auto bg-white rounded-xl shadow">
        <table className="w-full text-left">
          <thead className="bg-gray-100 text-sm">
            <tr>
              <th className="p-3">Kode</th>
              <th className="p-3">Tanggal</th>
              <th className="p-3">Supplier</th>
              <th className="p-3">Jumlah Item</th>
              <th className="p-3">Total</th>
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
            ) : data.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-6 text-center text-gray-500">
                  Belum ada data barang masuk
                </td>
              </tr>
            ) : (
              data.map((d) => (
                <tr key={d.kode_barang_masuk} className="border-t">
                  <td className="p-3">{d.kode_barang_masuk}</td>
                  <td className="p-3">{tanggalID(d.tanggal)}</td>
                  <td className="p-3">{d.supplier || "-"}</td>
                  <td className="p-3">{d.jumlah_item}</td>
                  <td className="p-3">{rupiah(d.total)}</td>
                  <td className="p-3 space-x-2">
                    <Link
                      to={`/karyawan/barang-masuk/${d.kode_barang_masuk}`}
                      className="px-3 py-1 bg-blue-500 text-white rounded"
                    >
                      Detail
                    </Link>
                    <button
                      onClick={() => hapus(d.kode_barang_masuk)}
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
