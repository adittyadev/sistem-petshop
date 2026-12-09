import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Receipt,
  Search,
  Eye,
  X,
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Stepper from "../../components/Stepper";

const API = "http://localhost:5000";
const LANGKAH = ["Di Siapkan", "Di Antar", "Di Terima"];
const PER_HALAMAN = [5, 10, 25];

const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
const tanggalID = (t) =>
  t
    ? new Date(t + "T00:00:00").toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "-";

const warnaPembayaran = {
  menunggu: "bg-amber-100 text-amber-800",
  lunas: "bg-emerald-100 text-emerald-800",
};
const labelPembayaran = { menunggu: "Menunggu verifikasi", lunas: "Lunas" };

const warnaPesanan = {
  "Di Siapkan": "bg-sky-100 text-[#0077C8]",
  "Di Antar": "bg-violet-100 text-violet-700",
  "Di Terima": "bg-slate-900 text-[#00B2FF]",
};

const posisi = (status) =>
  status === "Di Terima" ? 3 : Math.max(LANGKAH.indexOf(status), 0);

const KOLOM = [
  { key: "kode_transaksi", label: "Kode" },
  { key: "tanggal", label: "Tanggal" },
  { key: "status_pesanan", label: "Pesanan" },
  { key: "status_pembayaran", label: "Pembayaran" },
  { key: "total_bayar", label: "Total", kanan: true },
];

const FILTER = [
  { nilai: "semua", label: "Semua" },
  { nilai: "Di Siapkan", label: "Di Siapkan" },
  { nilai: "Di Antar", label: "Di Antar" },
  { nilai: "Di Terima", label: "Di Terima" },
];

function ModalTransaksi({ t, tutup }) {
  // Tutup dengan Esc, kunci scroll halaman selama modal terbuka
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && tutup();
    window.addEventListener("keydown", onKey);
    const lama = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = lama;
    };
  }, [tutup]);

  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={tutup}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="bb-pop max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 bg-[#050505] px-6 py-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#00B2FF]">
              Detail Transaksi
            </p>
            <p className="bb-heading mt-1 text-lg font-extrabold text-white">
              {t.kode_transaksi}
            </p>
            <p className="text-sm text-slate-400">{tanggalID(t.tanggal)}</p>
          </div>
          <button
            onClick={tutup}
            aria-label="Tutup"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-white transition hover:bg-[#00B2FF] hover:text-black"
          >
            <X size={18} />
          </button>
        </div>

        {/* Isi */}
        <div className="p-6">
          <div className="mb-6">
            <Stepper langkah={LANGKAH} sekarang={posisi(t.status_pesanan)} />
            {t.status_pembayaran === "menunggu" && (
              <p className="mt-3 text-center text-xs text-slate-500">
                Pesanan diproses setelah pembayaran diverifikasi.
              </p>
            )}
          </div>

          <ul className="divide-y rounded-xl border text-sm">
            {t.detail.map((d, idx) => (
              <li key={idx} className="flex justify-between gap-3 px-4 py-2.5">
                <span>
                  {d.nama_produk}{" "}
                  <span className="text-slate-400">x{d.jumlah}</span>
                </span>
                <span className="font-semibold">{rupiah(d.total)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${warnaPembayaran[t.status_pembayaran] || ""}`}
              >
                {labelPembayaran[t.status_pembayaran] || t.status_pembayaran}
              </span>
              <span className="text-sm text-slate-500">
                {t.metode_pembayaran || "-"}
              </span>
            </div>
            <span className="bb-heading text-xl font-extrabold text-[#0077C8]">
              {rupiah(t.total_bayar)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RiwayatTransaksi() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cari, setCari] = useState("");
  const [filter, setFilter] = useState("semua");
  const [urut, setUrut] = useState({ key: "tanggal", arah: "desc" });
  const [perHalaman, setPerHalaman] = useState(5);
  const [halaman, setHalaman] = useState(1);
  const [dipilih, setDipilih] = useState(null);

  useEffect(() => {
    fetch(`${API}/api/saya/transaksi`)
      .then((res) => res.json())
      .then((json) =>
        json.success ? setData(json.data) : setError(json.message),
      )
      .catch(() => setError("Gagal menghubungi server"))
      .finally(() => setLoading(false));
  }, []);

  const hasil = useMemo(() => {
    const kata = cari.trim().toLowerCase();

    const list = data.filter((t) => {
      if (filter !== "semua" && t.status_pesanan !== filter) return false;
      if (!kata) return true;
      return (
        (t.kode_transaksi || "").toLowerCase().includes(kata) ||
        (t.metode_pembayaran || "").toLowerCase().includes(kata) ||
        t.detail.some((d) => (d.nama_produk || "").toLowerCase().includes(kata))
      );
    });

    const arah = urut.arah === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      const x = a[urut.key];
      const y = b[urut.key];
      if (x == null) return 1;
      if (y == null) return -1;
      return (
        String(x).localeCompare(String(y), undefined, { numeric: true }) * arah
      );
    });
  }, [data, cari, filter, urut]);

  const totalHalaman = Math.max(1, Math.ceil(hasil.length / perHalaman));
  const halamanAktif = Math.min(halaman, totalHalaman);
  const awal = (halamanAktif - 1) * perHalaman;
  const tampil = hasil.slice(awal, awal + perHalaman);

  const ubahUrut = (key) => {
    setUrut((u) =>
      u.key === key
        ? { key, arah: u.arah === "asc" ? "desc" : "asc" }
        : { key, arah: "asc" },
    );
    setHalaman(1);
  };

  const IkonUrut = ({ k }) =>
    urut.key !== k ? (
      <ChevronsUpDown size={14} className="text-slate-300" />
    ) : urut.arah === "asc" ? (
      <ChevronUp size={14} className="text-[#00B2FF]" />
    ) : (
      <ChevronDown size={14} className="text-[#00B2FF]" />
    );

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-slate-900">
        Riwayat Transaksi
      </h1>
      <p className="mb-6 text-slate-600">
        Daftar pembelian dan status pesananmu.
      </p>

      {error && (
        <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          {error}
        </p>
      )}

      {loading ? (
        <div className="h-72 animate-pulse rounded-3xl bg-slate-200/70" />
      ) : data.length === 0 && !error ? (
        <div className="rounded-3xl bg-white p-12 text-center shadow">
          <Receipt size={40} className="mx-auto text-slate-300" />
          <p className="mt-3 font-bold text-slate-700">
            Belum ada riwayat transaksi
          </p>
          <Link
            to="/#produk"
            className="mt-4 inline-block rounded-full bg-[#050505] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#00B2FF] hover:text-black"
          >
            Lihat Produk
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl bg-white shadow-md">
          {/* Toolbar */}
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 focus-within:ring-4 focus-within:ring-[#00B2FF]/30 md:w-72">
              <Search size={16} className="text-slate-400" />
              <input
                value={cari}
                onChange={(e) => {
                  setCari(e.target.value);
                  setHalaman(1);
                }}
                placeholder="Cari kode atau produk..."
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {FILTER.map((f) => (
                <button
                  key={f.nilai}
                  onClick={() => {
                    setFilter(f.nilai);
                    setHalaman(1);
                  }}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    filter === f.nilai
                      ? "bg-[#050505] text-[#00B2FF]"
                      : "bg-slate-100 text-slate-600 hover:bg-[#00B2FF]/20"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tabel */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#050505] text-xs uppercase tracking-wider text-slate-300">
                <tr>
                  {KOLOM.map((k) => (
                    <th
                      key={k.key}
                      className={`px-4 py-3 ${k.kanan ? "text-right" : ""}`}
                    >
                      <button
                        onClick={() => ubahUrut(k.key)}
                        className="inline-flex items-center gap-1 font-bold uppercase hover:text-[#00B2FF]"
                      >
                        {k.label} <IkonUrut k={k.key} />
                      </button>
                    </th>
                  ))}
                  <th className="px-4 py-3 text-center font-bold">Aksi</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {tampil.length === 0 ? (
                  <tr>
                    <td
                      colSpan={KOLOM.length + 1}
                      className="px-4 py-12 text-center text-slate-500"
                    >
                      Data tidak ditemukan.
                    </td>
                  </tr>
                ) : (
                  tampil.map((t) => (
                    <tr
                      key={t.kode_transaksi}
                      className="transition hover:bg-[#F2FAFF]"
                    >
                      <td className="px-4 py-3 font-bold text-slate-900">
                        {t.kode_transaksi}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {tanggalID(t.tanggal)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${warnaPesanan[t.status_pesanan] || "bg-slate-100 text-slate-600"}`}
                        >
                          {t.status_pesanan || "-"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${warnaPembayaran[t.status_pembayaran] || ""}`}
                        >
                          {labelPembayaran[t.status_pembayaran] ||
                            t.status_pembayaran}
                        </span>
                      </td>
                      <td className="bb-heading whitespace-nowrap px-4 py-3 text-right font-extrabold text-[#0077C8]">
                        {rupiah(t.total_bayar)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => setDipilih(t)}
                          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#050505] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#00B2FF] hover:text-black"
                        >
                          <Eye size={14} /> Lihat Detail
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Footer / pagination */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 p-4 text-sm text-slate-600 sm:flex-row">
            <div className="flex items-center gap-2">
              <span>Tampilkan</span>
              <select
                value={perHalaman}
                onChange={(e) => {
                  setPerHalaman(Number(e.target.value));
                  setHalaman(1);
                }}
                className="rounded-full bg-slate-100 px-3 py-1.5 font-semibold outline-none focus:ring-4 focus:ring-[#00B2FF]/30"
              >
                {PER_HALAMAN.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <span>
                {hasil.length === 0
                  ? "0 data"
                  : `${awal + 1}-${Math.min(awal + perHalaman, hasil.length)} dari ${hasil.length}`}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setHalaman(halamanAktif - 1)}
                disabled={halamanAktif <= 1}
                aria-label="Halaman sebelumnya"
                className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 transition hover:bg-[#00B2FF] hover:text-black disabled:opacity-40 disabled:hover:bg-slate-100"
              >
                <ChevronLeft size={18} />
              </button>
              <span className="min-w-20 text-center font-semibold">
                {halamanAktif} / {totalHalaman}
              </span>
              <button
                onClick={() => setHalaman(halamanAktif + 1)}
                disabled={halamanAktif >= totalHalaman}
                aria-label="Halaman berikutnya"
                className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 transition hover:bg-[#00B2FF] hover:text-black disabled:opacity-40 disabled:hover:bg-slate-100"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {dipilih && <ModalTransaksi t={dipilih} tutup={() => setDipilih(null)} />}
    </div>
  );
}
