import { Bell, Search, UserCircle } from "lucide-react";
import { getUser } from "../lib/auth";

const INFO = {
  karyawan: {
    judul: "Panel Karyawan",
    sub: "Sistem Informasi BigBoss Petshop",
    peran: "Administrator Operasional",
  },
  pimpinan: {
    judul: "Panel Pimpinan",
    sub: "Sistem Informasi BigBoss Petshop",
    peran: "Pimpinan",
  },
  pelanggan: {
    judul: "Akun Saya",
    sub: "Pantau grooming dan transaksi kamu",
    peran: "Pelanggan",
  },
};

function Navbar() {
  const user = getUser();
  const info = INFO[user?.role] || INFO.karyawan;
  const tampilCari = user?.role !== "pelanggan";

  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">
      <div>
        <h2 className="text-lg font-bold text-slate-800">{info.judul}</h2>
        <p className="text-xs text-slate-500">{info.sub}</p>
      </div>

      <div className="flex items-center gap-5">
        {tampilCari && (
          <div className="hidden items-center gap-2 rounded-xl bg-slate-100 px-4 py-2 md:flex">
            <Search size={17} className="text-slate-400" />
            <input
              type="text"
              placeholder="Cari sesuatu..."
              className="w-36 bg-transparent text-sm outline-none"
            />
          </div>
        )}

        <button className="relative text-slate-500">
          <Bell size={21} />
        </button>

        <div className="flex items-center gap-3 border-l pl-5">
          <UserCircle size={35} className="text-blue-600" />
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">
              {user?.nama_lengkap || "Pengguna"}
            </p>
            <p className="text-xs text-slate-500">{info.peran}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
