import {
  LayoutDashboard,
  Users,
  Package,
  ClipboardList,
  PackagePlus,
  ShoppingCart,
  Scissors,
  Warehouse,
  Receipt,
  FileBarChart,
  PawPrint,
  LogOut,
  ChevronRight,
  User,
  Home,
  X,
  Stethoscope,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { hapusSesi, getUser } from "../lib/auth";
import { konfirmasi, toast } from "../lib/alert";

const menuGroups = [
  {
    label: "Menu Utama",
    items: [{ title: "Dashboard", path: "/karyawan", icon: LayoutDashboard }],
  },
  {
    label: "Master Data",
    items: [
      { title: "Pelanggan", path: "/karyawan/pelanggan", icon: Users },
      { title: "Produk", path: "/karyawan/produk", icon: Package },
      { title: "Layanan", path: "/karyawan/layanan", icon: ClipboardList },
      { title: "Diagnosa", path: "/karyawan/diagnosa", icon: Stethoscope },
      {
        title: "Barang Masuk",
        path: "/karyawan/barang-masuk",
        icon: PackagePlus,
      },
    ],
  },
  {
    label: "Transaksi",
    items: [
      {
        title: "Transaksi Penjualan",
        path: "/karyawan/transaksi",
        icon: ShoppingCart,
      },
      {
        title: "Layanan Grooming",
        path: "/karyawan/grooming",
        icon: Scissors,
      },
    ],
  },
  {
    label: "Laporan",
    items: [
      {
        title: "Laporan Stok",
        path: "/karyawan/laporan/stok",
        icon: Warehouse,
      },
      {
        title: "Laporan Penjualan",
        path: "/karyawan/laporan/penjualan",
        icon: Receipt,
      },
      {
        title: "Laporan Grooming",
        path: "/karyawan/laporan/grooming",
        icon: Scissors,
      },
      {
        title: "Laporan Pelanggan",
        path: "/karyawan/laporan/pelanggan",
        icon: Users,
      },
      {
        title: "Laporan Barang Masuk",
        path: "/karyawan/laporan/barang-masuk",
        icon: FileBarChart,
      },
    ],
  },
];

const menuPelanggan = [
  {
    label: "Akun Saya",
    items: [
      { title: "Status Grooming", path: "/akun/grooming", icon: Scissors },
      { title: "Riwayat Transaksi", path: "/akun/transaksi", icon: Receipt },
      { title: "Profil", path: "/akun/profil", icon: User },
    ],
  },
  {
    label: "Lainnya",
    items: [{ title: "Beranda", path: "/", icon: Home }],
  },
];

function Sidebar({ terbuka = false, tutup = () => {} }) {
  const navigate = useNavigate();

  const user = getUser();
  const grupTampil =
    user?.role === "pelanggan"
      ? menuPelanggan
      : user?.role === "pimpinan"
        ? menuGroups.filter((g) => g.label === "Laporan")
        : menuGroups;

  const keluar = async () => {
    const ya = await konfirmasi({
      judul: "Keluar dari akun?",
      teks: "Kamu harus masuk lagi untuk mengakses panel ini.",
      ya: "Ya, keluar",
      batal: "Batal",
      ikon: "question",
    });
    if (!ya) return;

    hapusSesi();
    navigate("/login", { replace: true });
    toast("Berhasil keluar");
  };

  return (
    <>
      {terbuka && (
        <div
          onClick={tutup}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-64 flex-col bg-[#0B0B0F] text-white transition-transform duration-300 lg:z-40 lg:translate-x-0 ${
          terbuka ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#FFE600] p-2 text-slate-900">
              <PawPrint size={25} />
            </div>

            <div>
              <h1 className="text-lg font-bold">BigBoss Petshop</h1>
              <p className="text-xs text-slate-400">Management System</p>
            </div>
          </div>

          <button
            type="button"
            onClick={tutup}
            aria-label="Tutup menu"
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {grupTampil.map((group) => (
            <div key={group.label} className="pt-6">
              <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                {group.label}
              </p>

              <div className="space-y-1">
                {group.items.map((menu) => {
                  const Icon = menu.icon;

                  return (
                    <NavLink
                      key={menu.path}
                      to={menu.path}
                      end={menu.path === "/karyawan" || menu.path === "/"}
                      onClick={tutup}
                      className={({ isActive }) =>
                        `flex items-center justify-between rounded-xl px-4 py-2.5 transition ${
                          isActive
                            ? "bg-[#FFE600] text-slate-900"
                            : "text-slate-400 hover:bg-white/10 hover:text-white"
                        }`
                      }
                    >
                      <div className="flex items-center gap-3">
                        <Icon size={19} />
                        <span className="text-sm font-medium">
                          {menu.title}
                        </span>
                      </div>

                      <ChevronRight size={15} />
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-white/10 p-4">
          <button
            type="button"
            onClick={keluar}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-400 hover:bg-white/10"
          >
            <LogOut size={19} />
            Keluar
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
