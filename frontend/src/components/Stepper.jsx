export default function Stepper({ langkah, sekarang }) {
  return (
    <div className="flex items-start">
      {langkah.map((nama, i) => {
        const selesai = i < sekarang;
        const aktif = i === sekarang;

        return (
          <div
            key={nama}
            className="flex flex-1 flex-col items-center text-center"
          >
            <div className="flex w-full items-center">
              <div
                className={`h-1 flex-1 ${
                  i === 0
                    ? "opacity-0"
                    : i <= sekarang
                      ? "bg-[#E91E8C]"
                      : "bg-slate-200"
                }`}
              />
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${
                  selesai
                    ? "bg-[#E91E8C] text-white"
                    : aktif
                      ? "animate-pulse bg-[#FFE600] text-slate-900 ring-4 ring-[#FFE600]/40"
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
                      ? "bg-[#E91E8C]"
                      : "bg-slate-200"
                }`}
              />
            </div>
            <p
              className={`mt-2 text-xs font-semibold ${
                selesai || aktif ? "text-slate-900" : "text-slate-400"
              }`}
            >
              {nama}
            </p>
          </div>
        );
      })}
    </div>
  );
}
