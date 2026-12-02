import { useState } from "react";
import { Link } from "react-router-dom";
import { PawPrint, Lock, Eye, EyeOff } from "lucide-react";
import "../home/home.css";

const kelasInput =
  "w-full rounded-xl border-2 border-slate-200 bg-white py-3 pl-11 pr-4 outline-none transition focus:border-[#E91E8C] focus:ring-4 focus:ring-[#E91E8C]/15";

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
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#E91E8C]"
      >
        {lihat ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}

export default function AuthLayout({ judul, subjudul, children }) {
  return (
    <div className="bb-home grid min-h-screen overflow-x-hidden bg-[#FFFDF0] lg:grid-cols-2">
      {/* Sisi kiri: dekoratif */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-[#FFE600] to-[#FFB800] lg:block">
        <div className="bb-blob absolute -left-20 top-10 h-80 w-80 rounded-full bg-white/40 blur-3xl" />
        <div
          className="bb-blob absolute -right-16 bottom-0 h-96 w-96 rounded-full bg-[#E91E8C]/30 blur-3xl"
          style={{ animationDelay: "-6s" }}
        />

        <div className="relative flex h-full flex-col items-center justify-center p-12 text-center">
          <div className="relative aspect-square w-72">
            <div className="bb-spin-slow absolute inset-0 rounded-full border-2 border-dashed border-[#E91E8C]/60" />
            <div className="absolute inset-4 rounded-full bg-white/60 shadow-2xl" />
            <div className="absolute inset-0 grid place-items-center">
              <span className="bb-float select-none text-[8rem]">🐶</span>
            </div>
            <span
              className="bb-float-slow absolute -right-4 top-4 grid h-16 w-16 select-none place-items-center rounded-full bg-white text-4xl shadow-xl"
              style={{ animationDelay: "-2s" }}
            >
              🐱
            </span>
            <span className="bb-float absolute -left-4 bottom-8 grid h-14 w-14 select-none place-items-center rounded-full bg-white text-3xl shadow-xl">
              🦴
            </span>
          </div>

          <h2 className="mt-10 text-3xl font-extrabold text-slate-900">
            BigBoss Petshop
          </h2>
          <p className="mt-3 max-w-sm text-slate-800">
            Grooming profesional dan perlengkapan terbaik untuk hewan
            kesayanganmu.
          </p>
        </div>
      </div>

      {/* Sisi kanan: form */}
      <div className="flex items-center justify-center px-5 py-10">
        <div className="bb-fade-up w-full max-w-md">
          <Link to="/" className="mb-8 inline-flex items-center gap-3">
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

          <h1 className="text-3xl font-extrabold text-slate-900">{judul}</h1>
          <p className="mt-2 text-slate-600">{subjudul}</p>

          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
