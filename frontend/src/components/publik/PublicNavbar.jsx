import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { PawPrint, Menu, X } from "lucide-react";
import "../../pages/home/home.css";
import { getUser, hapusSesi, tautanAkun } from "../../lib/auth";

const MENU = [
  { label: "Beranda", to: "/", end: true },
  { label: "Layanan", to: "/layanan" },
  { label: "Produk", to: "/produk" },
  { label: "Keunggulan", to: "/#keunggulan", hash: true },
  { label: "Kontak", to: "/#kontak", hash: true },
];

const kelasLink = (aktif) =>
  `relative font-semibold transition-colors hover:text-[#E91E8C] after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:bg-[#E91E8C] after:transition-all after:duration-300 ${
    aktif
      ? "text-[#E91E8C] after:w-full"
      : "text-slate-700 after:w-0 hover:after:w-full"
  }`;

export default function PublicNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [buka, setBuka] = useState(false);
  const [user, setUser] = useState(getUser());
  const akun = user ? tautanAkun(user.role) : null;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const keluar = () => {
    hapusSesi();
    setUser(null);
    setBuka(false);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || buka
          ? "bg-white/85 shadow-lg backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between px-5 transition-all duration-300 ${
          scrolled ? "h-16" : "h-20"
        }`}
      >
        <Link to="/" className="flex items-center gap-3">
          <span className="bb-wiggle grid h-11 w-11 place-items-center rounded-2xl bg-[#FFE600] text-slate-900 shadow-md">
            <PawPrint size={24} />
          </span>
          <span className="leading-tight">
            <span className="bb-heading block text-lg font-extrabold text-slate-900">
              BigBoss
            </span>
            <span className="block text-xs font-bold tracking-widest text-[#E91E8C]">
              PETSHOP
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {MENU.map((m) =>
            m.hash ? (
              <Link key={m.to} to={m.to} className={kelasLink(false)}>
                {m.label}
              </Link>
            ) : (
              <NavLink
                key={m.to}
                to={m.to}
                end={m.end}
                className={({ isActive }) => kelasLink(isActive)}
              >
                {m.label}
              </NavLink>
            ),
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              {akun && (
                <Link
                  to={akun.to}
                  className="font-semibold text-slate-700 hover:text-[#E91E8C]"
                >
                  {akun.label}
                </Link>
              )}
              <span className="text-sm font-semibold text-slate-600">
                Halo, {user.nama_lengkap?.split(" ")[0]}
              </span>
              <button
                onClick={keluar}
                className="rounded-full border-2 border-slate-900 px-4 py-2 text-sm font-bold text-slate-900 transition hover:bg-slate-900 hover:text-white"
              >
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="font-semibold text-slate-700 hover:text-[#E91E8C]"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="bb-shine rounded-full bg-[#E91E8C] px-5 py-2.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                Daftar
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setBuka(!buka)}
          className="grid h-10 w-10 place-items-center rounded-xl bg-white shadow md:hidden"
          aria-label="Menu"
        >
          {buka ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {buka && (
        <div className="bb-fade-down border-t bg-white px-5 pb-5 md:hidden">
          {MENU.map((m) => (
            <Link
              key={m.to}
              to={m.to}
              onClick={() => setBuka(false)}
              className="block border-b border-slate-100 py-3 font-semibold text-slate-700"
            >
              {m.label}
            </Link>
          ))}

          <div className="mt-4 flex flex-wrap items-center gap-3">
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
                  className="rounded-full border-2 border-slate-900 px-5 py-2 text-sm font-bold text-slate-900"
                >
                  Keluar
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setBuka(false)}
                  className="rounded-full border-2 border-slate-900 px-5 py-2 text-sm font-bold text-slate-900"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  onClick={() => setBuka(false)}
                  className="rounded-full bg-[#E91E8C] px-5 py-2 text-sm font-bold text-white"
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
