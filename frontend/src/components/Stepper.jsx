export default function Stepper({ langkah, sekarang }) {
  return (
    <ol className="flex items-start">
      {langkah.map((nama, i) => {
        const selesai = i < sekarang;
        const aktif = i === sekarang;

        return (
          <li
            key={nama}
            aria-current={aktif ? "step" : undefined}
            className="flex flex-1 flex-col items-center text-center"
          >
            <div className="flex w-full items-center">
              <div
                className={`h-1 flex-1 ${
                  i === 0
                    ? "opacity-0"
                    : i <= sekarang
                      ? "bg-[#00B2FF]"
                      : "bg-slate-200"
                }`}
              />
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${
                  selesai
                    ? "bg-[#050505] text-[#00B2FF]"
                    : aktif
                      ? "animate-pulse bg-[#00B2FF] text-slate-900 ring-4 ring-[#00B2FF]/30"
                      : "bg-slate-200 text-slate-500"
                }`}
              >
                {selesai ? "✓" : i + 1}
              </span>
              <div
                className={`h-1 flex-1 ${
                  i === langkah.length - 1
                    ? "opacity-0"
                    : i < sekarang
                      ? "bg-[#00B2FF]"
                      : "bg-slate-200"
                }`}
              />
            </div>
            <p
              className={`mt-2 px-1 text-xs font-semibold ${
                selesai || aktif ? "text-slate-900" : "text-slate-400"
              }`}
            >
              {nama}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
