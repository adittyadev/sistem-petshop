import { useEffect, useState } from "react";
import { PawPrint } from "lucide-react";

export const DURASI_LOADING = 1800; // ms

export default function LoadingMasuk({
  nama,
  teks = "Menyiapkan halamanmu...",
  judul,
}) {
  const [mulai, setMulai] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMulai(true), 50);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-[#050505] px-6">
      <div className="bb-blob pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-[#00B2FF]/30 blur-3xl" />
      <div
        className="bb-blob pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-[#0066FF]/30 blur-3xl"
        style={{ animationDelay: "-6s" }}
      />

      <div className="relative w-full max-w-xs text-center">
        <div className="relative mx-auto grid h-24 w-24 place-items-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-[#00B2FF]/30" />
          <span className="absolute inset-0 animate-spin rounded-full border-4 border-white/10 border-t-[#00B2FF] [animation-duration:1.1s]" />
          <PawPrint size={38} className="animate-bounce text-[#00B2FF]" />
        </div>

        <h2 className="bb-heading mt-8 text-2xl font-extrabold text-white">
          {judul || `Selamat datang${nama ? `, ${nama}` : ""}!`}
        </h2>
        <p className="mt-2 text-sm font-semibold text-slate-400">{teks}</p>

        <div className="mt-6 h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-[#00B2FF] shadow-[0_0_12px_#00B2FF] ease-out"
            style={{
              width: mulai ? "100%" : "0%",
              transitionProperty: "width",
              transitionDuration: `${DURASI_LOADING}ms`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
