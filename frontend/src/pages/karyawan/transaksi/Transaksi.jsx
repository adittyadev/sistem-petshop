import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, Receipt } from "lucide-react";
import DetailTransaksiModal from "./DetailTransaksiModal";
import StrukModal from "./StrukModal";
import { konfirmasi, toast } from "../../../lib/alert";

const API = "http://localhost:5000";
const URUTAN = ["Di Siapkan", "Di Antar", "Di Terima"];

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
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("semua");
  const [kodeDipilih, setKodeDipilih] = useState(null);
  const [proses, setProses] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const [kodeStruk, setKodeStruk] = useState(
    () => location.state?.kodeStruk || null,
  );

  const muat = () =>
    fetch(`${API}/api/transaksi`)
      .then((res) => res.json())
      .then((json) => {
        setError("");
        setData(json.data || []);
      })
      .catch(() =>
        setError("Gagal memuat data transaksi. Pastikan server berjalan."),
      )
      .finally(() => setLoading(false));

  useEffect(() => {
    muat();
  }, []);

  const ubah = async (kode, aksi, body, pesan) => {
    if (!(await konfirmasi(pesan))) return;

    setProses(kode);
    try {
      const res = await fetch(`${API}/api/transaksi/${kode}/${aksi}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = await res.json();
      toast(json.message, json.success ? "success" : "error");
      if (json.success) await muat();
    } catch {
      toast("Gagal menghubungi server", "error");
    } finally {
      setProses(null);
    }
  };

  const verifikasi = (kode) =>
    ubah(kode, "verifikasi", null, {
      judul: "Verifikasi pembayaran?",
      teks: `Transaksi ${kode} akan ditandai Lunas dan tidak bisa diubah lagi.`,
      ya: "Ya, verifikasi",
    });

  const ubahPesanan = (kode, status) =>
    ubah(
      kode,
      "status",
      { status_pesanan: status },
      {
        judul: "Ubah status pesanan?",
        teks: `Status pesanan ${kode} akan diubah menjadi "${status}".`,
        ya: "Ya, ubah",
      },
    );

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

  const selectBadge =
    "rounded-full px-2 py-1 text-xs font-medium outline-none disabled:cursor-not-allowed disabled:appearance-none";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-800">
          Transaksi Penjualan
        </h1>
        <Link
          to="/karyawan/transaksi/tambah"
          className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
        >
          + Transaksi Baru
        </Link>
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </p>
      )}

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
              tampil.map((t) => {
                const lunas = t.status_pembayaran === "lunas";
                const statusPesanan = t.status_pesanan || "Di Siapkan";
                const berikut = URUTAN[URUTAN.indexOf(statusPesanan) + 1];
                const sibuk = proses === t.kode_transaksi;

                return (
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

                    {/* Pembayaran: bisa diubah ke lunas, setelah lunas terkunci */}
                    <td className="p-3">
                      <select
                        value={t.status_pembayaran}
                        disabled={lunas || sibuk}
                        onChange={(e) =>
                          e.target.value === "lunas" &&
                          verifikasi(t.kode_transaksi)
                        }
                        className={`${selectBadge} ${warnaPembayaran[t.status_pembayaran]} ${lunas ? "" : "cursor-pointer"}`}
                      >
                        <option value="menunggu">Menunggu</option>
                        <option value="lunas">Lunas</option>
                      </select>
                    </td>

                    {/* Pesanan: hanya bisa maju setelah lunas, terkunci di "Di Terima" */}
                    <td className="p-3">
                      <select
                        value={statusPesanan}
                        disabled={!lunas || !berikut || sibuk}
                        onChange={(e) =>
                          ubahPesanan(t.kode_transaksi, e.target.value)
                        }
                        className={`${selectBadge} ${warnaPesanan[statusPesanan] || ""} ${lunas && berikut ? "cursor-pointer" : ""}`}
                      >
                        <option value={statusPesanan}>{statusPesanan}</option>
                        {berikut && <option value={berikut}>{berikut}</option>}
                      </select>
                    </td>

                    <td className="p-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setKodeDipilih(t.kode_transaksi)}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded"
                        >
                          <Eye size={14} /> Detail
                        </button>
                        {lunas && (
                          <button
                            onClick={() => setKodeStruk(t.kode_transaksi)}
                            className="inline-flex items-center gap-1 px-3 py-1 bg-slate-900 hover:bg-slate-700 text-white rounded"
                          >
                            <Receipt size={14} /> Struk
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {kodeDipilih && (
        <DetailTransaksiModal kode={kodeDipilih} tutup={tutupModal} />
      )}

      {kodeStruk && (
        <StrukModal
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
