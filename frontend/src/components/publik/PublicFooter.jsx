import { Link } from "react-router-dom";
import { PawPrint, MapPin, Clock, Phone, ArrowUp } from "lucide-react";
import { INFO, MENU } from "../../lib/publik";

export default function PublicFooter() {
  const kontak = [
    { Icon: MapPin, label: "Alamat", isi: INFO.alamat },
    { Icon: Clock, label: "Jam buka", isi: INFO.jam },
    { Icon: Phone, label: "Telepon", isi: INFO.telepon },
  ];

  const peta = `https://www.google.com/maps?q=${encodeURIComponent(
    INFO.alamat,
  )}&output=embed`;

  return (
    <footer
      id="kontak"
      className="scroll-mt-20 bg-[#0B0B0F] px-6 pt-12 text-slate-300 lg:px-12"
    >
      <div className="grid w-full gap-10 pb-10 md:grid-cols-2 lg:grid-cols-12">
        {/* Brand */}
        <div className="lg:col-span-3">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#FFE600] text-slate-900">
              <PawPrint size={24} />
            </span>
            <span className="leading-tight">
              <span className="bb-heading block text-lg font-extrabold text-white">
                BigBoss
              </span>
              <span className="block text-xs font-bold tracking-widest text-[#FFE600]">
                PETSHOP
              </span>
            </span>
          </div>
          <p className="mt-4 text-sm leading-relaxed">
            Petshop dan grooming untuk hewan kesayanganmu. Produk lengkap,
            layanan ramah.
          </p>
        </div>

        {/* Kontak */}
        <div className="lg:col-span-3">
          <h3 className="mb-4 font-bold text-white">Kontak</h3>
          <ul className="space-y-4 text-sm">
            {kontak.map(({ Icon, label, isi }) => (
              <li key={label} className="flex items-start gap-3">
                <Icon size={18} className="mt-0.5 shrink-0 text-[#FFE600]" />
                <span>
                  <span className="block font-semibold text-white">
                    {label}
                  </span>
                  {isi}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Tautan */}
        <div className="lg:col-span-2">
          <h3 className="mb-4 font-bold text-white">Tautan</h3>
          <ul className="space-y-3 text-sm">
            {MENU.map((m) => (
              <li key={m.to}>
                <Link to={m.to} className="transition hover:text-[#FFE600]">
                  {m.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Peta */}
        <div className="flex flex-col lg:col-span-4">
          <h3 className="mb-4 font-bold text-white">Lokasi kami</h3>
          <iframe
            title="Lokasi BigBoss Petshop"
            src={peta}
            loading="lazy"
            className="min-h-48 w-full flex-1 rounded-xl border-0"
          />
        </div>
      </div>

      <div className="flex w-full flex-col items-center justify-between gap-3 border-t border-white/10 py-5 text-sm md:flex-row">
        <p>
          © {new Date().getFullYear()} BigBoss Petshop. Semua hak dilindungi.
        </p>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex items-center gap-2 transition hover:text-[#FFE600]"
        >
          Kembali ke atas <ArrowUp size={16} />
        </button>
      </div>
    </footer>
  );
}
