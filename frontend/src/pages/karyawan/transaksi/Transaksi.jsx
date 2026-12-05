import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import DetailTransaksiModal from "./DetailTransaksiModal";
import StrukModal from "./StrukModal";

const API = "http://localhost:5000";

const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
const tanggalID = (t) =>
  t ? new Date(t + "T00:00:00").toLocaleDateString("id-ID") : "-";

const warnaPembayaran = {
  menunggu: "bg-yellow-100 text-yellow-800",
  lunas: "bg-green-100 text-green-800",
};
const warnaPesanan = {
  "Di Siapkan": "bg-gray-100 text-gray-700",
  "Di Antar": "bg-blue-100 text-blue-800",
  "Di Terima": "bg-green-100 text-green-800",
};

export default function Transaksi() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("semua");
  const [kodeDipilih, setKodeDipilih] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  const [kodeStruk, setKodeStruk] = useState(null);

  useEffect(() => {
    const kode = location.state?.kodeStruk;

    console.log("KODE DARI NAVIGASI:", kode);

    if (kode) {
      setKodeStruk(kode);
    }
  }, [location.state]); 

  const muat = () =>
    fetch(`${API}/api/transaksi`)
      .then((res) => res.json())
      .then((json) => setData(json.data))
      .finally(() => setLoading(false));

  useEffect(() => {
    muat();
  }, []);

  // Tutup modal lalu segarkan daftar (badge "Baru" dan status ikut diperbarui)
  const tutupModal = () => {
    setKodeDipilih(null);
    muat();
  };

  const tampil =
    filter === "menunggu"
      ? data.filter((d) => d.status_pembayaran === "menunggu")
      : data;

  const jumlahMenunggu = data.filter(
    (d) => d.status_pembayaran === "menunggu",
  ).length;

  const tab = (aktif) =>
    `px-4 py-2 rounded-lg text-sm font-medium ${
      aktif ? "bg-slate-900 text-white" : "bg-gray-200"
    }`;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Transaksi Penjualan</h1>
        <Link
          to="/karyawan/transaksi/tambah"
          className="bg-yellow-400 hover:bg-yellow-500 font-semibold px-4 py-2 rounded-lg"
        >
          + Transaksi Baru
        </Link>
      </div>

      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setFilter("semua")}
          className={tab(filter === "semua")}
        >
          Semua
        </button>
        <button
          onClick={() => setFilter("menunggu")}
          className={tab(filter === "menunggu")}
        >
          Menunggu Verifikasi ({jumlahMenunggu})
        </button>
      </div>

      <div className="overflow-x-auto bg-white rounded-xl shadow">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3">Kode</th>
              <th className="p-3">Tanggal</th>
              <th className="p-3">Pelanggan</th>
              <th className="p-3">Total</th>
              <th className="p-3">Metode</th>
              <th className="p-3">Jenis</th>
              <th className="p-3">Pembayaran</th>
              <th className="p-3">Pesanan</th>
              <th className="p-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="9" className="p-6 text-center text-gray-500">
                  Memuat data...
                </td>
              </tr>
            ) : tampil.length === 0 ? (
              <tr>
                <td colSpan="9" className="p-6 text-center text-gray-500">
                  Belum ada transaksi
                </td>
              </tr>
            ) : (
              tampil.map((t) => (
                <tr key={t.kode_transaksi} className="border-t">
                  <td className="p-3 whitespace-nowrap">
                    {t.kode_transaksi}
                    {!t.dilihat_admin && (
                      <span className="ml-2 px-2 py-0.5 rounded-full bg-red-500 text-white text-xs">
                        Baru
                      </span>
                    )}
                  </td>
                  <td className="p-3">{tanggalID(t.tanggal)}</td>
                  <td className="p-3">{t.namapelanggan || "Umum"}</td>
                  <td className="p-3 whitespace-nowrap">
                    {rupiah(t.total_bayar)}
                  </td>
                  <td className="p-3">{t.metode_pembayaran}</td>
                  <td className="p-3 capitalize">{t.jenis_transaksi}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${warnaPembayaran[t.status_pembayaran]}`}
                    >
                      {t.status_pembayaran}
                    </span>
                  </td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${warnaPesanan[t.status_pesanan] || ""}`}
                    >
                      {t.status_pesanan || "-"}
                    </span>
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => setKodeDipilih(t.kode_transaksi)}
                      className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded"
                    >
                      Detail
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {kodeDipilih && (
        <DetailTransaksiModal
          kode={kodeDipilih}
          tutup={tutupModal}
          onBerubah={muat}
        />
      )}

      {kodeStruk && (
        <StrukModal
          kode={kodeStruk}
          tutup={() => {
            setKodeStruk(null);
            navigate(location.pathname, {
              replace: true,
              state: null,
            });
            muat();
          }}
        />
      )}
    </div>
  );
}
