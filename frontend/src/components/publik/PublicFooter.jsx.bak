import { Link } from "react-router-dom";
import { PawPrint, MapPin, Clock, Phone } from "lucide-react";
import { INFO, MENU } from "../../lib/publik";

export default function PublicFooter() {
  return (
    <footer
      id="kontak"
      className="scroll-mt-20 bg-slate-950 px-5 pt-16 text-slate-300"
    >
      <div className="mx-auto grid max-w-7xl gap-10 pb-12 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#00B2FF] text-slate-900">
              <PawPrint size={24} />
            </span>
            <span className="leading-tight">
              <span className="bb-heading block text-lg font-extrabold text-white">
                BigBoss
              </span>
              <span className="block text-xs font-bold tracking-widest text-[#0077C8]">
                PETSHOP
              </span>
            </span>
          </div>
          <p className="mt-4 text-sm leading-relaxed">
            Petshop dan grooming untuk hewan kesayanganmu. Produk lengkap,
            layanan ramah.
          </p>
        </div>

        <div>
          <h3 className="mb-4 font-bold text-white">Kontak</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-3">
              <MapPin size={18} className="mt-0.5 shrink-0 text-[#00B2FF]" />
              {INFO.alamat}
            </li>
            <li className="flex items-start gap-3">
              <Clock size={18} className="mt-0.5 shrink-0 text-[#00B2FF]" />
              {INFO.jam}
            </li>
            <li className="flex items-start gap-3">
              <Phone size={18} className="mt-0.5 shrink-0 text-[#00B2FF]" />
              {INFO.telepon}
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-bold text-white">Tautan</h3>
          <ul className="space-y-2 text-sm">
            {MENU.map((m) => (
              <li key={m.to}>
                <Link to={m.to} className="transition hover:text-[#00B2FF]">
                  {m.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 border-t border-white/10 py-6 text-sm md:flex-row">
        <p>
          © {new Date().getFullYear()} BigBoss Petshop. Semua hak dilindungi.
        </p>
        <Link to="/karyawan" className="transition hover:text-[#00B2FF]">
          Login Karyawan
        </Link>
      </div>
    </footer>
  );
}
