export default function PageHeader({ label, judul, teks }) {
  return (
    <section className="relative overflow-hidden bg-[#F2FAFF] px-5 pb-10 pt-32 text-center md:pt-40">
      <div className="bb-blob pointer-events-none absolute -left-24 top-10 h-64 w-64 rounded-full bg-[#FFE600]/30 blur-3xl" />
      <div
        className="bb-blob pointer-events-none absolute -right-20 top-20 h-64 w-64 rounded-full bg-[#050505]/20 blur-3xl"
        style={{ animationDelay: "-6s" }}
      />

      <div className="bb-fade-up relative mx-auto max-w-2xl">
        <span className="inline-block rounded-full bg-[#FFE600]/20 px-4 py-1.5 text-sm font-bold text-slate-900">
          {label}
        </span>
        {judul && (
          <h1 className="mt-4 text-3xl font-extrabold text-slate-900 md:text-5xl">
            {judul}
          </h1>
        )}
        {teks && <p className="mt-3 text-slate-600">{teks}</p>}
      </div>
    </section>
  );
}
