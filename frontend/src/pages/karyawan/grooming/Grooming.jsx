import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import DetailGroomingModal from "./DetailGroomingModal";
import StrukGroomingModal from "./StrukGroomingModal";

const API = "http://localhost:5000";

const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
const tanggalID = (t) =>
  t ? new Date(t + "T00:00:00").toLocaleDateString("id-ID") : "-";

const warnaPembayaran = {
  menunggu: "bg-yellow-100 text-yellow-800",
  lunas: "bg-green-100 text-green-800",
};
const warnaStatus = {
  proses: "bg-blue-100 text-blue-800",
  selesai: "bg-green-100 text-green-800",
  batal: "bg-red-100 text-red-800",
};

export default function Grooming() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("semua");
  const [kodeDipilih, setKodeDipilih] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Buka struk otomatis jika datang dari halaman form
  const [kodeStruk, setKodeStruk] = useState(
    () => location.state?.kodeStruk || null,
  );

  const muat = () =>
    fetch(`${API}/api/grooming`)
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

  const menunggu = data.filter(
    (d) => d.status_pembayaran === "menunggu" && d.status !== "batal",
  );
  const tampil = filter === "menunggu" ? menunggu : data;

  const tab = (aktif) =>
    `px-4 py-2 rounded-lg text-sm font-medium ${
      aktif ? "bg-slate-900 text-white" : "bg-gray-200"
    }`;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Layanan Grooming</h1>
        <Link
          to="/karyawan/grooming/tambah"
          className="bg-yellow-400 hover:bg-yellow-500 font-semibold px-4 py-2 rounded-lg"
        >
          + Grooming Baru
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
          Menunggu Verifikasi ({menunggu.length})
        </button>
      </div>

      <div className="overflow-x-auto bg-white rounded-xl shadow">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3">Kode</th>
              <th className="p-3">Tanggal</th>
              <th className="p-3">Pelanggan</th>
              <th className="p-3">Layanan</th>
              <th className="p-3">Total</th>
              <th className="p-3">Metode</th>
              <th className="p-3">Pembayaran</th>
              <th className="p-3">Status</th>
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
                  Belum ada data grooming
                </td>
              </tr>
            ) : (
              tampil.map((g) => (
                <tr key={g.kode_grooming} className="border-t">
                  <td className="p-3 whitespace-nowrap">
                    {g.kode_grooming}
                    {!g.dilihat_admin && (
                      <span className="ml-2 px-2 py-0.5 rounded-full bg-red-500 text-white text-xs">
                        Baru
                      </span>
                    )}
                  </td>
                  <td className="p-3">{tanggalID(g.tanggal)}</td>
                  <td className="p-3">{g.namapelanggan || "Umum"}</td>
                  <td className="p-3 max-w-56 truncate">{g.layanan || "-"}</td>
                  <td className="p-3 whitespace-nowrap">{rupiah(g.total)}</td>
                  <td className="p-3">{g.metode_pembayaran || "-"}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${warnaPembayaran[g.status_pembayaran] || ""}`}
                    >
                      {g.status_pembayaran}
                    </span>
                  </td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${warnaStatus[g.status] || ""}`}
                    >
                      {g.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => setKodeDipilih(g.kode_grooming)}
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
        <DetailGroomingModal
          kode={kodeDipilih}
          tutup={tutupModal}
          onBerubah={muat}
        />
      )}

      {kodeStruk && (
        <StrukGroomingModal
          kode={kodeStruk}
          tutup={() => {
            setKodeStruk(null);
            navigate(location.pathname, { replace: true, state: null });
            muat();
          }}
        />
      )}
    </div>
  );
}
