import {
  Package,
  ShoppingCart,
  Users,
  Scissors,
  ArrowUpRight,
  Clock,
} from "lucide-react";

import { useEffect, useState } from "react";

function Dashboard() {
  // Menyimpan data statistik dari API
  const [stats, setStats] = useState({
    total_produk: 0,
    total_penjualan: 0,
    total_pelanggan: 0,
    booking_grooming: 0,
    total_pendapatan: 0,
  });

  // Mengambil data dari backend
  useEffect(() => {
    fetch("http://localhost:5000/api/dashboard/stats")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Gagal mengambil data dashboard");
        }

        return response.json();
      })
      .then((result) => {
        if (result.success) {
          setStats(result.data);
        }
      })
      .catch((error) => {
        console.error("Gagal mengambil statistik:", error);
      });
  }, []);

  // Data kartu statistik
  const statistics = [
    {
      title: "Total Produk",
      value: stats.total_produk,
      description: "Produk terdaftar",
      icon: Package,
      color: "blue",
    },
    {
      title: "Total Penjualan",
      value: stats.total_penjualan,
      description: "Transaksi hari ini",
      icon: ShoppingCart,
      color: "green",
    },
    {
      title: "Total Pelanggan",
      value: stats.total_pelanggan,
      description: "Pelanggan terdaftar",
      icon: Users,
      color: "purple",
    },
    {
      title: "Booking Grooming",
      value: stats.booking_grooming,
      description: "Booking hari ini",
      icon: Scissors,
      color: "orange",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>

        <p className="mt-1 text-sm text-slate-500">
          Selamat datang di panel operasional BigBoss Petshop.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => {
          const Icon = item.icon;

          const colors = {
            blue: "bg-blue-100 text-blue-600",
            green: "bg-green-100 text-green-600",
            purple: "bg-purple-100 text-purple-600",
            orange: "bg-orange-100 text-orange-600",
          };

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{item.title}</p>

                  <h2 className="mt-2 text-3xl font-bold text-slate-800">
                    {item.value.toLocaleString("id-ID")}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${colors[item.color]}`}>
                  <Icon size={25} />
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-400">{item.description}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800">Aktivitas Terbaru</h3>

            <button className="text-sm text-blue-600">Lihat semua</button>
          </div>

          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <Clock size={35} className="text-slate-300" />

            <p className="mt-3 font-medium text-slate-600">
              Belum ada aktivitas
            </p>

            <p className="mt-1 text-sm text-slate-400">
              Aktivitas transaksi akan muncul di sini.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="font-bold text-slate-800">Informasi Sistem</h3>

          <div className="mt-5 space-y-5">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-100 p-2 text-green-600">
                <ArrowUpRight size={20} />
              </div>

              <div>
                <p className="text-sm font-medium text-slate-700">
                  Sistem berjalan
                </p>

                <p className="text-xs text-slate-400">Dashboard operasional</p>
              </div>
            </div>

            <div>
              <p className="text-sm text-slate-500">Pendapatan hari ini</p>

              <p className="mt-1 text-xl font-bold text-slate-800">
                Rp {stats.total_pendapatan.toLocaleString("id-ID")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
