import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

const API = "http://localhost:5000";

const URUTAN = ["Di Siapkan", "Di Antar", "Di Terima"];

const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
const tanggalID = (t) =>
  t ? new Date(t + "T00:00:00").toLocaleDateString("id-ID") : "-";

export default function DetailTransaksi() {
  const { kode } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [proses, setProses] = useState(false);

  const muat = async () => {
    const res = await fetch(`${API}/api/transaksi/${kode}`);
    const json = await res.json();
    if (!json.success) return setError(json.message);
    setData(json.data);
  };

  useEffect(() => {
    muat();
  }, [kode]);

  const kirim = async (url, body) => {
    setProses(true);
    try {
      const res = await fetch(`${API}/api/transaksi/${kode}/${url}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = await res.json();
      alert(json.message);
      if (json.success) await muat();
    } finally {
      setProses(false);
    }
  };

  const verifikasi = () => {
    if (confirm("Verifikasi pembayaran transaksi ini?")) kirim("verifikasi");
  };

  const ubahStatus = (status) => {
    if (confirm(`Ubah status pesanan menjadi "${status}"?`))
      kirim("status", { status_pesanan: status });
  };

  if (error) return <p className="p-6 text-red-600">{error}</p>;
  if (!data) return <p className="p-6 text-gray-500">Memuat data...</p>;

  const statusSekarang = data.status_pesanan || "Di Siapkan";
  const statusBerikut = URUTAN[URUTAN.indexOf(statusSekarang) + 1];

  const info = (label, nilai) => (
    <div>
      <p className="text-gray-500">{label}</p>
      <p className="font-semibold">{nilai || "-"}</p>
    </div>
  );

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Detail Transaksi</h1>
        <Link
          to="/karyawan/transaksi"
          className="px-4 py-2 rounded-lg bg-gray-200"
        >
          Kembali
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow p-6 mb-4 grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
        {info("Kode", data.kode_transaksi)}
        {info("Tanggal", tanggalID(data.tanggal))}
        {info("Jenis", data.jenis_transaksi)}
        {info("Pelanggan", data.namapelanggan || "Umum")}
        {info("No. HP", data.no_hp)}
        {info("Alamat", data.alamat)}
        {info("Metode Pembayaran", data.metode_pembayaran)}
        {info("Status Pembayaran", data.status_pembayaran)}
        {info("Waktu Bayar", data.waktu_bayar)}
        {info("Status Pesanan", statusSekarang)}
      </div>

      {data.bukti_pembayaran && (
        <div className="bg-white rounded-xl shadow p-6 mb-4">
          <p className="text-sm text-gray-500 mb-2">Bukti Pembayaran</p>
          <img
            src={`${API}/uploads/bukti/${data.bukti_pembayaran}`}
            alt="Bukti pembayaran"
            className="max-h-80 rounded border"
          />
        </div>
      )}

      <div className="overflow-x-auto bg-white rounded-xl shadow mb-4">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3">Produk</th>
              <th className="p-3">Harga</th>
              <th className="p-3">Jumlah</th>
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
                <td className="p-3">{rupiah(d.total)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t">
            <tr className="font-bold">
              <td className="p-3" colSpan="3">
                Total Bayar
              </td>
              <td className="p-3">{rupiah(data.total_bayar)}</td>
            </tr>
            <tr>
              <td className="p-3" colSpan="3">
                Dibayar
              </td>
              <td className="p-3">{rupiah(data.bayar)}</td>
            </tr>
            <tr>
              <td className="p-3" colSpan="3">
                Kembalian
              </td>
              <td className="p-3">{rupiah(data.kembalian)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="flex gap-2">
        {data.status_pembayaran === "menunggu" && (
          <button
            onClick={verifikasi}
            disabled={proses}
            className="px-4 py-2 rounded-lg bg-green-600 text-white font-semibold disabled:opacity-50"
          >
            Verifikasi Pembayaran
          </button>
        )}

        {data.status_pembayaran === "lunas" && statusBerikut && (
          <button
            onClick={() => ubahStatus(statusBerikut)}
            disabled={proses}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold disabled:opacity-50"
          >
            Ubah ke "{statusBerikut}"
          </button>
        )}
      </div>
    </div>
  );
}
