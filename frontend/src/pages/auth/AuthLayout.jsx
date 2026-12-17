import { useState } from "react";
import { Link } from "react-router-dom";
import { PawPrint, Lock, Eye, EyeOff } from "lucide-react";
import "../home/home.css";

const kelasInput =
  "w-full rounded-xl border-2 border-slate-200 bg-white py-3 pl-11 pr-4 font-semibold text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#00B2FF] focus:ring-4 focus:ring-[#00B2FF]/20";

export function Field({ ikon: Ikon, ...props }) {
  return (
    <div className="relative">
      <Ikon
        size={18}
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
      />
      <input {...props} className={kelasInput} />
    </div>
  );
}

export function PasswordField(props) {
  const [lihat, setLihat] = useState(false);

  return (
    <div className="relative">
      <Lock
        size={18}
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
      />
      <input
        {...props}
        type={lihat ? "text" : "password"}
        className={`${kelasInput} pr-12`}
      />
      <button
        type="button"
        onClick={() => setLihat(!lihat)}
        aria-label={lihat ? "Sembunyikan password" : "Lihat password"}
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#00B2FF]"
      >
        {lihat ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}

export default function AuthLayout({ judul, subjudul, children }) {
  return (
    <div className="bb-home relative grid min-h-screen place-items-center overflow-hidden bg-[#050505] px-5 py-10">
      {/* Blob latar biru */}
      <div className="bb-blob pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-[#00B2FF]/30 blur-3xl" />
      <div
        className="bb-blob pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-[#0066FF]/30 blur-3xl"
        style={{ animationDelay: "-6s" }}
      />

      {/* Garis grid halus */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      {/* Hiasan telapak kaki */}
      <PawPrint
        size={150}
        className="bb-float pointer-events-none absolute left-[6%] top-[12%] hidden text-[#00B2FF]/15 md:block"
      />
      <PawPrint
        size={120}
        className="bb-float-slow pointer-events-none absolute bottom-[10%] right-[8%] hidden text-[#00B2FF]/15 md:block"
      />

      {/* Konten di tengah */}
      <div className="bb-fade-up relative z-10 w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-3">
          <span className="bb-wiggle grid h-12 w-12 place-items-center rounded-full bg-[#00B2FF] text-slate-900 shadow-[0_0_30px_rgba(0,178,255,0.5)]">
            <PawPrint size={24} />
          </span>
          <span className="leading-none">
            <span className="bb-heading block text-xl font-extrabold text-white">
              BigBoss
            </span>
            <span className="block text-[10px] font-bold tracking-[0.25em] text-[#00B2FF]">
              PETSHOP
            </span>
          </span>
        </Link>

        <div className="rounded-3xl border-2 border-[#00B2FF] bg-white p-7 shadow-[0_0_60px_rgba(0,178,255,0.25)] sm:p-9">
          <div className="text-center">
            <h1 className="bb-heading text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {judul}
            </h1>
            <p className="mt-2 text-sm text-slate-600">{subjudul}</p>
          </div>

          <div className="mt-7">{children}</div>
        </div>
      </div>
    </div>
  );
}
