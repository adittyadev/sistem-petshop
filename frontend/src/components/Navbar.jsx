import { useEffect, useState } from "react";
import { ExternalLink, Menu, UserCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { getUser } from "../lib/auth";

const API = "http://localhost:5000";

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

function Navbar({ bukaSidebar }) {
  const [user, setUser] = useState(getUser());
  const [foto, setFoto] = useState(getUser()?.foto || null);
  const [fotoGagal, setFotoGagal] = useState(false);

  const info = INFO[user?.role] || INFO.karyawan;
  // Foto profil tersimpan di folder pelanggan, jadi hanya untuk role pelanggan
  const adaFoto = user?.role === "pelanggan" && foto && !fotoGagal;

  // Ikuti perubahan sesi (misalnya setelah ganti foto atau nama di halaman Profil)
  useEffect(() => {
    const sinkron = () => {
      const u = getUser();
      setUser(u);
      setFoto(u?.foto || null);
      setFotoGagal(false);
    };
    window.addEventListener("bb-sesi-berubah", sinkron);
    window.addEventListener("storage", sinkron);
    return () => {
      window.removeEventListener("bb-sesi-berubah", sinkron);
      window.removeEventListener("storage", sinkron);
    };
  }, []);

  // Ambil foto terbaru dari server (sesi login belum tentu membawa foto)
  useEffect(() => {
    if (user?.role !== "pelanggan") return;

    fetch(`${API}/api/saya/profil`)
      .then((res) => res.json())
      .then((json) => {
        if (!json.success) return;
        setFoto(json.data.foto || null);
        setFotoGagal(false);
      })
      .catch(() => {});
  }, [user?.role]);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:h-20 sm:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={bukaSidebar}
          aria-label="Buka menu navigasi"
          className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-100 lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div>
          <h2 className="text-base font-bold text-slate-800 sm:text-lg">
            {info.judul}
          </h2>
          <p className="hidden text-xs text-slate-500 sm:block">{info.sub}</p>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <Link
          to="/"
          className="hidden items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 sm:inline-flex"
        >
          <ExternalLink size={14} />
          Lihat Website
        </Link>

        <div className="flex items-center gap-3 sm:border-l sm:border-slate-200 sm:pl-5">
          {adaFoto ? (
            <img
              src={`${API}/uploads/pelanggan/${foto}`}
              alt="Foto profil"
              onError={() => setFotoGagal(true)}
              className="h-9 w-9 rounded-full object-cover ring-2 ring-blue-100"
            />
          ) : (
            <UserCircle size={36} className="text-blue-600" />
          )}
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
