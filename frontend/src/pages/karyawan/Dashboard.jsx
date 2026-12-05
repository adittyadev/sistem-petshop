import {
  Package,
  ShoppingCart,
  Users,
  Scissors,
  Truck,
  Wallet,
  AlertTriangle,
  CalendarClock,
  Clock,
} from "lucide-react";

import { useEffect, useState } from "react";

const angka = (n) => Number(n || 0).toLocaleString("id-ID");
const rupiah = (n) => "Rp " + angka(n);
const tanggalID = (t, opsi = { day: "numeric", month: "short" }) =>
  t ? new Date(t + "T00:00:00").toLocaleDateString("id-ID", opsi) : "-";

const JENIS = {
  penjualan: {
    label: "Penjualan",
    icon: ShoppingCart,
    warna: "bg-green-100 text-green-600",
  },
  grooming: {
    label: "Grooming",
    icon: Scissors,
    warna: "bg-orange-100 text-orange-600",
  },
  barang_masuk: {
    label: "Barang masuk",
    icon: Truck,
    warna: "bg-blue-100 text-blue-600",
  },
};

const kartu =
  "min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";

function Kosong({ teks }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <Clock size={32} className="text-slate-300" />
      <p className="mt-3 text-sm text-slate-500">{teks}</p>
    </div>
  );
}

function Peringatan({ judul, icon: Icon, jumlah, data, kosong, render }) {
  return (
    <div className={kartu}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 font-bold text-slate-800">
          <Icon size={18} className="shrink-0 text-amber-500" />
          {judul}
        </h3>
        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
          {angka(jumlah)}
        </span>
      </div>

      {data.length === 0 ? (
        <p className="mt-4 text-sm text-slate-400">{kosong}</p>
      ) : (
        <ul className="mt-3 divide-y divide-slate-100">{data.map(render)}</ul>
      )}
    </div>
  );
}

function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/api/dashboard/stats")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Gagal mengambil data dashboard");
        }
        return response.json();
      })
      .then((result) => {
        if (!result.success) throw new Error(result.message);
        setData(result.data);
      })
      .catch((err) => {
        console.error("Gagal mengambil statistik:", err);
        setError("Gagal mengambil data dashboard. Pastikan server berjalan.");
      });
  }, []);

  const stats = data || {};
  const grafik = stats.grafik || [];
  const aktivitas = stats.aktivitas || [];
  const tertinggi = Math.max(1, ...grafik.map((g) => g.total));
  const total7Hari = grafik.reduce((s, g) => s + g.total, 0);
  const nilai = (n) => (data ? angka(n) : "–");

  const statistics = [
    {
      title: "Total Produk",
      value: stats.total_produk,
      description: "Produk terdaftar",
      icon: Package,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Penjualan",
      value: stats.total_penjualan,
      description: "Transaksi lunas hari ini",
      icon: ShoppingCart,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Pelanggan",
      value: stats.total_pelanggan,
      description: "Pelanggan terdaftar",
      icon: Users,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Grooming",
      value: stats.booking_grooming,
      description: "Booking hari ini",
      icon: Scissors,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Selamat datang di panel operasional BigBoss Petshop.
          </p>
        </div>
        <p className="text-sm text-slate-500">
          {new Date().toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {/* Pendapatan hari ini */}
      <div className="flex items-center justify-between gap-4 rounded-2xl bg-slate-900 p-5 text-white">
        <div className="min-w-0">
          <p className="text-sm text-slate-300">Pendapatan hari ini</p>
          <p className="mt-1 break-words text-2xl font-bold sm:text-3xl">
            Rp {nilai(stats.total_pendapatan)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Penjualan dan grooming yang sudah lunas
          </p>
        </div>
        <div className="shrink-0 rounded-xl bg-yellow-400 p-3 text-slate-900">
          <Wallet size={26} />
        </div>
      </div>

      {/* Kartu statistik */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
        {statistics.map(({ title, value, description, icon: Icon, color }) => (
          <div key={title} className={kartu}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm text-slate-500">{title}</p>
                <h2 className="mt-2 text-2xl font-bold text-slate-800 sm:text-3xl">
                  {nilai(value)}
                </h2>
              </div>
              <div className={`shrink-0 rounded-xl p-2 sm:p-3 ${color}`}>
                <Icon size={22} />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-400">{description}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-3">
        {/* Grafik */}
        <div className={`${kartu} xl:col-span-2`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-slate-800">
              Pendapatan 7 hari terakhir
            </h3>
            <p className="text-sm font-semibold text-slate-600">
              {rupiah(total7Hari)}
            </p>
          </div>

          <div className="mt-5 flex h-52 items-stretch gap-2 sm:gap-4">
            {grafik.map((g) => (
              <div
                key={g.tanggal}
                className="flex min-w-0 flex-1 flex-col items-center"
                title={`${tanggalID(g.tanggal)}: ${rupiah(g.total)}`}
              >
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t-md bg-yellow-400"
                    style={{
                      height: `${(g.total / tertinggi) * 100}%`,
                      minHeight: g.total > 0 ? 4 : 0,
                    }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {tanggalID(g.tanggal, { weekday: "short" })}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Peringatan */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-1">
          <Peringatan
            judul="Stok menipis"
            icon={AlertTriangle}
            jumlah={stats.jumlah_stok_menipis}
            data={stats.stok_menipis || []}
            kosong="Tidak ada stok yang menipis."
            render={(p) => (
              <li
                key={p.kode_produk}
                className="flex justify-between gap-3 py-2 text-sm"
              >
                <span className="truncate text-slate-700">{p.nama_produk}</span>
                <span className="shrink-0 font-semibold text-red-600">
                  sisa {angka(p.stok)}
                </span>
              </li>
            )}
          />
          <Peringatan
            judul="Segera expired"
            icon={CalendarClock}
            jumlah={stats.jumlah_expired}
            data={stats.expired || []}
            kosong="Tidak ada produk yang mendekati expired."
            render={(p) => (
              <li
                key={p.id}
                className="flex justify-between gap-3 py-2 text-sm"
              >
                <span className="truncate text-slate-700">
                  {p.nama_produk} ({angka(p.jumlah_tersisa)})
                </span>
                <span className="shrink-0 text-slate-500">
                  {tanggalID(p.tanggal_expired, {
                    day: "numeric",
                    month: "short",
                    year: "2-digit",
                  })}
                </span>
              </li>
            )}
          />
        </div>
      </div>

      {/* Aktivitas terbaru */}
      <div className={kartu}>
        <h3 className="font-bold text-slate-800">Aktivitas Terbaru</h3>

        {aktivitas.length === 0 ? (
          <Kosong
            teks={!data && !error ? "Memuat data..." : "Belum ada aktivitas"}
          />
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {aktivitas.map((a) => {
              const { label, icon: Icon, warna } = JENIS[a.jenis];
              return (
                <li
                  key={`${a.jenis}-${a.kode}`}
                  className="flex items-center gap-3 py-3"
                >
                  <div className={`shrink-0 rounded-lg p-2 ${warna}`}>
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-700">
                      {label} · {a.nama}
                    </p>
                    <p className="truncate text-xs text-slate-400">
                      {a.kode} · {tanggalID(a.tanggal)}
                      {a.status ? ` · ${a.status}` : ""}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-slate-700">
                    {rupiah(a.total)}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
