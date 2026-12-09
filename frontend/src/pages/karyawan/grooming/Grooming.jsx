import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, Receipt } from "lucide-react";
import DetailGroomingModal from "./DetailGroomingModal";
import StrukGroomingModal from "./StrukGroomingModal";
import { konfirmasi, toast } from "../../../lib/alert";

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
const labelStatus = { proses: "Proses", selesai: "Selesai", batal: "Batal" };

export default function Grooming() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("semua");
  const [kodeDipilih, setKodeDipilih] = useState(null);
  const [proses, setProses] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Buka struk otomatis jika datang dari halaman form
  const [kodeStruk, setKodeStruk] = useState(
    () => location.state?.kodeStruk || null,
  );

  const muat = () =>
    fetch(`${API}/api/grooming`)
      .then((res) => res.json())
      .then((json) => {
        setError("");
        setData(json.data || []);
      })
      .catch(() =>
        setError("Gagal memuat data grooming. Pastikan server berjalan."),
      )
      .finally(() => setLoading(false));

  useEffect(() => {
    muat();
  }, []);

  // Kirim perubahan status langsung dari kolom tabel
  const ubah = async (kode, aksi, body, pesan) => {
    if (!(await konfirmasi(pesan))) return;

    setProses(kode);
    try {
      const res = await fetch(`${API}/api/grooming/${kode}/${aksi}`, {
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
      teks: `Grooming ${kode} akan ditandai Lunas dan tidak bisa diubah lagi.`,
      ya: "Ya, verifikasi",
    });

  const ubahStatus = (kode, status) =>
    ubah(
      kode,
      "status",
      { status },
      status === "selesai"
        ? {
            judul: "Tandai selesai?",
            teks: `Grooming ${kode} akan ditandai Selesai dan tidak bisa diubah lagi.`,
            ya: "Ya, selesai",
          }
        : {
            judul: "Batalkan grooming?",
            teks: `Grooming ${kode} akan dibatalkan dan tidak bisa diubah lagi.`,
            ya: "Ya, batalkan",
            ikon: "warning",
            bahaya: true,
          },
    );

  // Tutup modal detail lalu segarkan daftar (badge "Baru" ikut diperbarui)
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

  const selectBadge =
    "rounded-full px-2 py-1 text-xs font-medium outline-none disabled:cursor-not-allowed disabled:appearance-none";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-800">Layanan Grooming</h1>
        <Link
          to="/karyawan/grooming/tambah"
          className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
        >
          + Grooming Baru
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
              tampil.map((g) => {
                const lunas = g.status_pembayaran === "lunas";
                const berjalan = g.status === "proses";
                const sibuk = proses === g.kode_grooming;

                return (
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
                    <td className="p-3 max-w-56 truncate">
                      {g.layanan || "-"}
                    </td>
                    <td className="p-3 whitespace-nowrap">{rupiah(g.total)}</td>
                    <td className="p-3">{g.metode_pembayaran || "-"}</td>

                    {/* Pembayaran: bisa diubah ke lunas, setelah lunas terkunci */}
                    <td className="p-3">
                      <select
                        value={g.status_pembayaran}
                        disabled={lunas || g.status === "batal" || sibuk}
                        onChange={(e) =>
                          e.target.value === "lunas" &&
                          verifikasi(g.kode_grooming)
                        }
                        className={`${selectBadge} ${warnaPembayaran[g.status_pembayaran] || ""} ${lunas || g.status === "batal" ? "" : "cursor-pointer"}`}
                      >
                        <option value="menunggu">Menunggu</option>
                        <option value="lunas">Lunas</option>
                      </select>
                    </td>

                    {/* Status: selesai hanya jika sudah lunas, terkunci setelah selesai/batal */}
                    <td className="p-3">
                      <select
                        value={g.status}
                        disabled={!berjalan || sibuk}
                        onChange={(e) =>
                          ubahStatus(g.kode_grooming, e.target.value)
                        }
                        className={`${selectBadge} ${warnaStatus[g.status] || ""} ${berjalan ? "cursor-pointer" : ""}`}
                      >
                        <option value={g.status}>
                          {labelStatus[g.status] || g.status}
                        </option>
                        {berjalan && (
                          <>
                            <option value="selesai" disabled={!lunas}>
                              Selesai{lunas ? "" : " (verifikasi dulu)"}
                            </option>
                            <option value="batal">Batal</option>
                          </>
                        )}
                      </select>
                    </td>

                    <td className="p-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setKodeDipilih(g.kode_grooming)}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded"
                        >
                          <Eye size={14} /> Detail
                        </button>
                        {lunas && (
                          <button
                            onClick={() => setKodeStruk(g.kode_grooming)}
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
        <DetailGroomingModal kode={kodeDipilih} tutup={tutupModal} />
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
