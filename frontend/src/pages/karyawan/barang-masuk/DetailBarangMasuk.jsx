import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

const API = "http://localhost:5000";

const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
const tanggalID = (t) =>
  t ? new Date(t + "T00:00:00").toLocaleDateString("id-ID") : "-";

export default function DetailBarangMasuk() {
  const { kode } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API}/api/barang-masuk/${kode}`)
      .then((res) => res.json())
      .then((json) => {
        if (!json.success) return setError(json.message);
        setData(json.data);
      });
  }, [kode]);

  if (error) return <p className="p-6 text-red-600">{error}</p>;
  if (!data) return <p className="p-6 text-gray-500">Memuat data...</p>;

  const total = data.detail.reduce((sum, d) => sum + Number(d.total || 0), 0);

  return (
    <div className="p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Detail Barang Masuk</h1>
        <Link
          to="/karyawan/barang-masuk"
          className="px-4 py-2 rounded-lg bg-gray-200"
        >
          Kembali
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow p-6 mb-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
        <div>
          <p className="text-gray-500">Kode</p>
          <p className="font-semibold">{data.kode_barang_masuk}</p>
        </div>
        <div>
          <p className="text-gray-500">Tanggal</p>
          <p className="font-semibold">{tanggalID(data.tanggal)}</p>
        </div>
        <div>
          <p className="text-gray-500">Supplier</p>
          <p className="font-semibold">{data.supplier || "-"}</p>
        </div>
      </div>

      <div className="overflow-x-auto bg-white rounded-xl shadow">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3">Produk</th>
              <th className="p-3">Harga Beli</th>
              <th className="p-3">Jumlah</th>
              <th className="p-3">Sisa</th>
              <th className="p-3">Expired</th>
              <th className="p-3">Total</th>
            </tr>
          </thead>
          <tbody>
            {data.detail.map((d) => (
              <tr key={d.id} className="border-t">
                <td className="p-3">
                  {d.produk_id} - {d.nama_produk}
                </td>
                <td className="p-3">{rupiah(d.harga)}</td>
                <td className="p-3">{d.jumlah}</td>
                <td className="p-3">{d.jumlah_tersisa}</td>
                <td className="p-3">{tanggalID(d.tanggal_expired)}</td>
                <td className="p-3">{rupiah(d.total)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t font-bold">
              <td className="p-3" colSpan="5">
                Total
              </td>
              <td className="p-3">{rupiah(total)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
