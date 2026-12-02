import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { PawPrint, Scissors, Receipt, User, LogOut } from "lucide-react";
import "../home/home.css";
import { getUser, hapusSesi } from "../../lib/auth";

export default function AkunLayout() {
  const navigate = useNavigate();
  const user = getUser();

  const keluar = () => {
    if (!confirm("Yakin ingin keluar?")) return;
    hapusSesi();
    navigate("/login", { replace: true });
  };

  const tab = ({ isActive }) =>
    `flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition ${
      isActive
        ? "bg-[#FFE600] text-slate-900 shadow"
        : "text-slate-600 hover:bg-white hover:text-[#E91E8C]"
    }`;

  return (
    <div className="bb-home min-h-screen bg-[#FFFDF0]">
      <header className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3">
          <Link to="/" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#FFE600] text-slate-900 shadow-md">
              <PawPrint size={22} />
            </span>
            <span className="leading-tight">
              <span className="bb-heading block font-extrabold text-slate-900">
                BigBoss
              </span>
              <span className="block text-[10px] font-bold tracking-widest text-[#E91E8C]">
                PETSHOP
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm font-semibold text-slate-600 sm:block">
              Halo, {user?.nama_lengkap?.split(" ")[0]}
            </span>
            <button
              onClick={keluar}
              className="flex items-center gap-2 rounded-full border-2 border-slate-900 px-4 py-1.5 text-sm font-bold text-slate-900 transition hover:bg-slate-900 hover:text-white"
            >
              <LogOut size={16} /> Keluar
            </button>
          </div>
        </div>

        <nav className="mx-auto flex max-w-5xl items-center gap-2 overflow-x-auto px-5 pb-3">
          <NavLink to="/akun/grooming" className={tab}>
            <Scissors size={16} /> Status Grooming
          </NavLink>
          <NavLink to="/akun/transaksi" className={tab}>
            <Receipt size={16} /> Riwayat Transaksi
          </NavLink>
          <NavLink to="/akun/profil" className={tab}>
            <User size={16} /> Profil
          </NavLink>
          <Link
            to="/"
            className="ml-auto whitespace-nowrap text-sm font-semibold text-slate-500 hover:text-[#E91E8C]"
          >
            &larr; Beranda
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-8">
        <Outlet />
      </main>
    </div>
  );
}
