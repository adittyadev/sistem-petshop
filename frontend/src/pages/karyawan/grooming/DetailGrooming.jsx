import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

const API = "http://localhost:5000";

const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
const tanggalID = (t) =>
  t ? new Date(t + "T00:00:00").toLocaleDateString("id-ID") : "-";

export default function DetailGrooming() {
  const { kode } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [proses, setProses] = useState(false);

  const muat = async () => {
    const res = await fetch(`${API}/api/grooming/${kode}`);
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
      const res = await fetch(`${API}/api/grooming/${kode}/${url}`, {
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
    if (confirm("Verifikasi pembayaran grooming ini?")) kirim("verifikasi");
  };

  const ubahStatus = (status) => {
    const teks = status === "selesai" ? "menandai SELESAI" : "MEMBATALKAN";
    if (
      confirm(
        `Yakin ingin ${teks} grooming ini? Status tidak bisa diubah lagi.`,
      )
    )
      kirim("status", { status });
  };

  if (error) return <p className="p-6 text-red-600">{error}</p>;
  if (!data) return <p className="p-6 text-gray-500">Memuat data...</p>;

  const info = (label, nilai) => (
    <div>
      <p className="text-gray-500">{label}</p>
      <p className="font-semibold capitalize">{nilai || "-"}</p>
    </div>
  );

  return (
    <div className="p-6 max-w-3xl">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Detail Grooming</h1>
        <Link
          to="/karyawan/grooming"
          className="px-4 py-2 rounded-lg bg-gray-200"
        >
          Kembali
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow p-6 mb-4 grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
        {info("Kode", data.kode_grooming)}
        {info("Tanggal", tanggalID(data.tanggal))}
        {info("Pelanggan", data.namapelanggan || "Umum")}
        {info("No. HP", data.no_hp)}
        {info("Alamat", data.alamat)}
        {info("Metode Pembayaran", data.metode_pembayaran)}
        {info("Status Pembayaran", data.status_pembayaran)}
        {info("Status", data.status)}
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
              <th className="p-3">Layanan</th>
              <th className="p-3">Harga</th>
            </tr>
          </thead>
          <tbody>
            {data.detail.map((d) => (
              <tr key={d.id} className="border-t">
                <td className="p-3">{d.jenis_layanan}</td>
                <td className="p-3">{rupiah(d.harga)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t">
            <tr className="font-bold">
              <td className="p-3">Total</td>
              <td className="p-3">{rupiah(data.total)}</td>
            </tr>
            <tr>
              <td className="p-3">Dibayar</td>
              <td className="p-3">{rupiah(data.bayar)}</td>
            </tr>
            <tr>
              <td className="p-3">Kembalian</td>
              <td className="p-3">{rupiah(data.kembalian)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      {data.status === "proses" && (
        <>
          <div className="flex flex-wrap gap-2">
            {data.status_pembayaran === "menunggu" && (
              <button
                onClick={verifikasi}
                disabled={proses}
                className="px-4 py-2 rounded-lg bg-green-600 text-white font-semibold disabled:opacity-50"
              >
                Verifikasi Pembayaran
              </button>
            )}

            {data.status_pembayaran === "lunas" && (
              <button
                onClick={() => ubahStatus("selesai")}
                disabled={proses}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold disabled:opacity-50"
              >
                Tandai Selesai
              </button>
            )}

            <button
              onClick={() => ubahStatus("batal")}
              disabled={proses}
              className="px-4 py-2 rounded-lg bg-red-500 text-white font-semibold disabled:opacity-50"
            >
              Batalkan
            </button>
          </div>

          {data.status_pembayaran === "menunggu" && (
            <p className="mt-2 text-sm text-gray-500">
              Verifikasi pembayaran dulu sebelum menandai selesai.
            </p>
          )}
        </>
      )}
    </div>
  );
}
