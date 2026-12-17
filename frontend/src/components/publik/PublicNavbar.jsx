import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { PawPrint, Menu, X, ShoppingCart } from "lucide-react";
import "../../pages/home/home.css";
import { getUser, hapusSesi, tautanAkun } from "../../lib/auth";
import { useKeranjang } from "../../context/keranjangContext";

const MENU = [
  { label: "Beranda", to: "/", end: true },
  { label: "Layanan", to: "/layanan" },
  { label: "Produk", to: "/produk" },
  { label: "Diagnosa", to: "/diagnosa" },
];

const kelasLink = (aktif) =>
  `rounded-full px-4 py-2 text-sm font-bold transition-all duration-200 ${
    aktif
      ? "bg-[#FFE600] text-slate-900 shadow-sm"
      : "text-white/80 hover:bg-white/10 hover:text-white"
  }`;

export default function PublicNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [buka, setBuka] = useState(false);
  const [user, setUser] = useState(getUser());
  const akun = user ? tautanAkun(user.role) : null;
  const { totalItem, setTerbuka, sinkronUser } = useKeranjang();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const keluar = () => {
    hapusSesi();
    sinkronUser();
    setUser(null);
    setBuka(false);
  };

  const tombolKeranjang = (
    <button
      onClick={() => setTerbuka(true)}
      aria-label="Buka keranjang"
      data-keranjang
      className="relative grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white transition hover:bg-[#FFE600] hover:text-slate-900"
    >
      <ShoppingCart size={20} />
      {totalItem > 0 && (
        <span
          key={totalItem}
          className="bb-pop absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#FFE600] px-1 text-[11px] font-extrabold text-slate-900"
        >
          {totalItem}
        </span>
      )}
    </button>
  );

  const kelasAkun =
    "rounded-full px-4 py-2 text-sm font-bold text-white/80 transition hover:bg-white/10 hover:text-white";

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-4">
      {/* Pil utama: kaca gelap, sama di semua posisi scroll */}
      <div
        className={`mx-auto flex max-w-6xl items-center justify-between rounded-full border bg-[#0B0B0F]/70 pl-2 pr-2 backdrop-blur-xl transition-all duration-300 ${
          scrolled
            ? "h-14 border-white/15 shadow-xl shadow-black/40"
            : "h-16 border-white/10 shadow-lg shadow-black/20"
        }`}
      >
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5">
          <span className="bb-wiggle grid h-10 w-10 place-items-center rounded-full bg-[#FFE600] text-slate-900">
            <PawPrint size={21} />
          </span>
          <span className="leading-none">
            <span className="bb-heading block text-base font-extrabold text-white">
              BigBoss
            </span>
            <span className="block text-[10px] font-bold tracking-[0.25em] text-white/60">
              PETSHOP
            </span>
          </span>
        </Link>

        {/* Menu desktop */}
        <nav className="hidden items-center gap-1 md:flex">
          {MENU.map((m) => (
            <NavLink
              key={m.to}
              to={m.to}
              end={m.end}
              className={({ isActive }) => kelasLink(isActive)}
            >
              {m.label}
            </NavLink>
          ))}
        </nav>

        {/* Akun desktop */}
        <div className="hidden items-center gap-2 md:flex">
          {tombolKeranjang}

          {user ? (
            <>
              {akun && (
                <Link to={akun.to} className={kelasAkun}>
                  {akun.label}
                </Link>
              )}
              <span className="hidden text-sm font-semibold text-white/60 lg:inline">
                Halo, {user.nama_lengkap?.split(" ")[0]}
              </span>
              <button
                onClick={keluar}
                className="rounded-full border border-white/25 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-white hover:text-slate-900"
              >
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={kelasAkun}>
                Masuk
              </Link>
              <Link
                to="/register"
                className="bb-shine rounded-full bg-[#FFE600] px-5 py-2.5 text-sm font-bold text-slate-900 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#FFE600]/30"
              >
                Daftar
              </Link>
            </>
          )}
        </div>

        {/* Keranjang + tombol menu (mobile) */}
        <div className="flex items-center gap-2 md:hidden">
          {tombolKeranjang}
          <button
            onClick={() => setBuka(!buka)}
            className="grid h-10 w-10 place-items-center rounded-full bg-[#FFE600] text-slate-900"
            aria-label="Menu"
          >
            {buka ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Menu mobile (kartu melayang di bawah pil) */}
      {buka && (
        <div className="bb-fade-down mx-auto mt-2 max-w-6xl rounded-3xl border border-white/15 bg-[#0B0B0F]/95 p-3 shadow-xl shadow-black/40 backdrop-blur-xl md:hidden">
          {MENU.map((m) => (
            <Link
              key={m.to}
              to={m.to}
              onClick={() => setBuka(false)}
              className="block rounded-2xl px-4 py-3 font-bold text-white transition hover:bg-white/10"
            >
              {m.label}
            </Link>
          ))}

          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-white/10 px-1 pt-3">
            {user ? (
              <>
                {akun && (
                  <Link
                    to={akun.to}
                    onClick={() => setBuka(false)}
                    className="rounded-full bg-[#FFE600] px-5 py-2 text-sm font-bold text-slate-900"
                  >
                    {akun.label}
                  </Link>
                )}
                <button
                  onClick={keluar}
                  className="rounded-full border border-white/25 px-5 py-2 text-sm font-bold text-white"
                >
                  Keluar
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setBuka(false)}
                  className="rounded-full border border-white/25 px-5 py-2 text-sm font-bold text-white"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  onClick={() => setBuka(false)}
                  className="rounded-full bg-[#FFE600] px-5 py-2 text-sm font-bold text-slate-900"
                >
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
