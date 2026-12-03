import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  PawPrint,
  Scissors,
  Sparkles,
  Droplets,
  Heart,
  Smile,
  Star,
  Tag,
  Package,
  ArrowUp,
  ArrowRight,
  MessageCircle,
} from "lucide-react";
import "./home.css";
import Navbar from "../../components/publik/PublicNavbar";
import PublicFooter from "../../components/publik/PublicFooter";
import { API, rupiah, waLink } from "../../lib/publik";

const MARQUEE = [
  "Grooming Profesional",
  "Makanan Hewan",
  "Aksesoris Lucu",
  "Obat & Vitamin",
  "Pelayanan Ramah",
];

const IKON_LAYANAN = [Scissors, Sparkles, Droplets, Heart, Smile, Star];

const KEUNGGULAN = [
  {
    ikon: Package,
    judul: "Produk Lengkap",
    teks: "Makanan, aksesoris, hingga obat-obatan untuk hewan kesayangan tersedia dalam satu tempat.",
  },
  {
    ikon: Scissors,
    judul: "Grooming Profesional",
    teks: "Perawatan bulu dan kebersihan dikerjakan dengan teliti dan penuh kasih sayang.",
  },
  {
    ikon: Tag,
    judul: "Harga Jelas",
    teks: "Daftar harga produk dan layanan transparan, tanpa biaya tersembunyi.",
  },
  {
    ikon: Heart,
    judul: "Pelayanan Ramah",
    teks: "Tim kami siap membantu memilihkan yang terbaik untuk si bulu.",
  },
];

const LANGKAH = [
  {
    no: "1",
    judul: "Pilih Layanan",
    teks: "Lihat daftar layanan grooming dan produk yang kamu butuhkan.",
  },
  {
    no: "2",
    judul: "Hubungi atau Datang",
    teks: "Booking lewat WhatsApp atau langsung datang ke toko kami.",
  },
  {
    no: "3",
    judul: "Si Bulu Siap!",
    teks: "Hewan kesayanganmu pulang bersih, wangi, dan bahagia.",
  },
];

const YOUTUBE_ID = "cn21CT7TB68";
const JUMLAH_BERANDA = 3;

function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [tampil, setTampil] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setTampil(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`bb-reveal ${tampil ? "bb-visible" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

const HURUF_BESAR = "BIGBOSS".split("");

function KucingSVG() {
  return (
    <svg
      viewBox="0 0 400 500"
      className="h-full w-auto drop-shadow-[0_0_40px_rgba(0,178,255,0.35)]"
      role="img"
      aria-label="Kucing BigBoss Petshop"
    >
      {/* Ekor */}
      <g className="bb-tail">
        <path
          d="M285 440 C385 440 400 340 355 285"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="34"
          strokeLinecap="round"
        />
        <path
          d="M285 440 C385 440 400 340 355 285"
          fill="none"
          stroke="#B45309"
          strokeWidth="34"
          strokeLinecap="round"
          strokeDasharray="14 46"
          opacity="0.5"
        />
        <circle cx="355" cy="285" r="17" fill="#FEF3C7" />
      </g>

      {/* Badan */}
      <path
        d="M105 500 C85 380 130 300 200 300 C270 300 315 380 295 500 Z"
        fill="#F59E0B"
      />
      <ellipse cx="200" cy="435" rx="52" ry="72" fill="#FEF3C7" />
      <rect x="130" y="448" width="48" height="52" rx="24" fill="#FEF3C7" />
      <rect x="222" y="448" width="48" height="52" rx="24" fill="#FEF3C7" />

      {/* Kepala (miring pelan) */}
      <g className="bb-head">
        {/* Telinga */}
        <path d="M98 165 L92 62 L175 120 Z" fill="#F59E0B" />
        <path d="M112 142 L108 96 L150 123 Z" fill="#F9A8D4" />
        <path d="M302 165 L308 62 L225 120 Z" fill="#F59E0B" />
        <path d="M288 142 L292 96 L250 123 Z" fill="#F9A8D4" />

        <ellipse cx="200" cy="215" rx="118" ry="100" fill="#F59E0B" />

        {/* Belang dahi */}
        <path
          d="M200 118 V152"
          stroke="#B45309"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M168 125 L176 152"
          stroke="#B45309"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M232 125 L224 152"
          stroke="#B45309"
          strokeWidth="9"
          strokeLinecap="round"
        />

        {/* Moncong */}
        <ellipse cx="200" cy="258" rx="50" ry="34" fill="#FEF3C7" />

        {/* Mata (berkedip) */}
        <g className="bb-blink">
          <ellipse cx="152" cy="205" rx="19" ry="23" fill="#fff" />
          <ellipse cx="248" cy="205" rx="19" ry="23" fill="#fff" />
          <ellipse cx="152" cy="208" rx="10" ry="17" fill="#0f172a" />
          <ellipse cx="248" cy="208" rx="10" ry="17" fill="#0f172a" />
          <circle cx="156" cy="201" r="4" fill="#fff" />
          <circle cx="252" cy="201" r="4" fill="#fff" />
        </g>

        {/* Hidung & mulut */}
        <path d="M188 240 H212 L200 254 Z" fill="#00B2FF" />
        <path
          d="M200 254 V262 M200 262 Q186 274 172 264 M200 262 Q214 274 228 264"
          fill="none"
          stroke="#7C2D12"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Kumis */}
        <g
          stroke="#7C2D12"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.7"
        >
          <path d="M145 255 L88 246" />
          <path d="M145 265 L90 272" />
          <path d="M255 255 L312 246" />
          <path d="M255 265 L310 272" />
        </g>
      </g>

      {/* Kolar */}
      <path
        d="M122 312 Q200 358 278 312"
        fill="none"
        stroke="#00B2FF"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <circle
        cx="200"
        cy="347"
        r="14"
        fill="#00B2FF"
        stroke="#B45309"
        strokeWidth="3"
      />
    </svg>
  );
}

function HeroKucing() {
  const ref = useRef(null);

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty(
      "--mx",
      ((e.clientX - r.left) / r.width - 0.5).toFixed(3),
    );
    el.style.setProperty(
      "--my",
      ((e.clientY - r.top) / r.height - 0.5).toFixed(3),
    );
  };

  return (
    <section
      id="beranda"
      ref={ref}
      onMouseMove={onMove}
      className="relative min-h-screen overflow-hidden bg-[#050505]"
    >
      {/* Blob latar biru */}
      <div className="bb-blob pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-[#00B2FF]/30 blur-3xl" />
      <div
        className="bb-blob pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-[#0066FF]/30 blur-3xl"
        style={{ animationDelay: "-6s" }}
      />

      {/* Garis grid halus */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      {/* Teks raksasa (di belakang kucing) */}
      <div className="bb-hero-text pointer-events-none absolute inset-x-0 bottom-[20%] z-0 flex select-none justify-center">
        <h1
          aria-label="BigBoss Petshop"
          className="flex font-black leading-none tracking-tighter text-[#00B2FF]"
          style={{
            fontSize: "clamp(4rem, 17vw, 19rem)",
            textShadow: "0 0 60px rgba(0,178,255,0.45)",
          }}
        >
          {HURUF_BESAR.map((h, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="bb-letter inline-block"
              style={{ animationDelay: `${0.15 + i * 0.09}s` }}
            >
              {h}
            </span>
          ))}
        </h1>
      </div>

      {/* Angka outline */}
      <span
        aria-hidden="true"
        className="bb-fade-up pointer-events-none absolute right-5 top-28 z-0 select-none text-7xl font-black text-transparent md:right-16 md:text-9xl"
        style={{ WebkitTextStroke: "2px #ffffff", animationDelay: "0.9s" }}
      >
        BB
      </span>

      {/* Kucing */}
      <div className="bb-hero-cat pointer-events-none absolute inset-x-0 bottom-0 z-10 flex h-[62%] justify-center md:h-[74%]">
        <div className="bb-cat-in h-full">
          <div className="bb-cat-float h-full">
            <KucingSVG />
          </div>
        </div>
      </div>

      {/* Teks kiri atas */}
      <div className="bb-fade-up absolute left-5 top-28 z-20 max-w-[15rem] md:left-12 md:top-32 md:max-w-xs">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#00B2FF] px-3 py-1 text-xs font-bold text-black">
          <Sparkles size={14} /> Petshop &amp; Grooming di Padang
        </span>
        <p className="mt-4 text-lg font-extrabold uppercase leading-snug text-white md:text-2xl">
          Rawat si bulu dengan sepenuh hati.
        </p>
        <p className="mt-2 text-sm font-semibold text-slate-300">
          Grooming, makanan, aksesoris &amp; perlengkapan hewan.
        </p>
      </div>
    </section>
  );
}

function SectionHeader({ label, judul, teks, terang = false }) {
  return (
    <Reveal className="mx-auto mb-12 max-w-2xl text-center">
      <span
        className={`inline-block rounded-full px-4 py-1.5 text-sm font-bold ${
          terang
            ? "bg-white/10 text-[#00B2FF]"
            : "bg-[#00B2FF]/20 text-slate-900"
        }`}
      >
        {label}
      </span>
      <h2
        className={`mt-4 text-3xl font-extrabold md:text-4xl ${
          terang ? "text-white" : "text-slate-900"
        }`}
      >
        {judul}
      </h2>
      <p className={`mt-3 ${terang ? "text-slate-300" : "text-slate-600"}`}>
        {teks}
      </p>
    </Reveal>
  );
}

const Skeleton = () => (
  <div className="h-64 animate-pulse rounded-3xl bg-slate-200/70" />
);

function VideoGrooming() {
  const ref = useRef(null);
  const [tampil, setTampil] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setTampil(true);
          obs.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section className="bg-white px-5 py-24">
      <div className="mx-auto max-w-4xl">
        <Reveal delay={150}>
          <div className="relative">
            <div className="absolute inset-0 translate-x-4 translate-y-4 rounded-[2rem] bg-[#00B2FF]" />

            <div
              ref={ref}
              className="relative aspect-video overflow-hidden rounded-[2rem] bg-slate-900 shadow-2xl"
            >
              {tampil ? (
                <iframe
                  className="pointer-events-none absolute left-1/2 top-1/2 h-[135%] w-[135%] max-w-none -translate-x-1/2 -translate-y-1/2"
                  src={`https://www.youtube.com/embed/${YOUTUBE_ID}?autoplay=1&mute=1&loop=1&playlist=${YOUTUBE_ID}&controls=0&modestbranding=1&rel=0&iv_load_policy=3&disablekb=1&fs=0&playsinline=1`}
                  title="Video grooming kucing"
                  allow="autoplay; encrypted-media"
                  tabIndex={-1}
                />
              ) : (
                <img
                  src={`https://i.ytimg.com/vi/${YOUTUBE_ID}/hqdefault.jpg`}
                  alt=""
                  className="h-full w-full object-cover"
                />
              )}
            </div>

            <div className="bb-float absolute -left-4 -top-4 flex items-center gap-2 rounded-2xl bg-white px-4 py-2 text-sm font-bold text-slate-900 shadow-xl">
              <Scissors size={16} className="text-[#0077C8]" /> Grooming
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function Home() {
  const { hash } = useLocation();
  const [produk, setProduk] = useState([]);
  const [layanan, setLayanan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tombolAtas, setTombolAtas] = useState(false);

  useEffect(() => {
    document.title = "BigBoss Petshop";

    const html = document.documentElement;
    const lama = html.style.scrollBehavior;
    html.style.scrollBehavior = "smooth";

    Promise.all([
      fetch(`${API}/api/produk`)
        .then((r) => r.json())
        .catch(() => ({ data: [] })),
      fetch(`${API}/api/layanan`)
        .then((r) => r.json())
        .catch(() => ({ data: [] })),
    ])
      .then(([p, l]) => {
        setProduk(p.data || []);
        setLayanan(l.data || []);
      })
      .finally(() => setLoading(false));

    const onScroll = () => setTombolAtas(window.scrollY > 500);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      html.style.scrollBehavior = lama;
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const el = document.getElementById(hash.slice(1));
    if (el) el.scrollIntoView();
  }, [hash]);

  const layananTampil = layanan.slice(0, JUMLAH_BERANDA);
  const produkTampil = produk.slice(0, JUMLAH_BERANDA);

  return (
    <div className="bb-home overflow-x-hidden bg-white text-slate-800">
      <Navbar />

      <HeroKucing />

      <div className="-mx-4 -rotate-1 bg-[#00B2FF] py-4 shadow-lg shadow-[#00B2FF]/30">
        <div className="bb-marquee-track">
          {[...MARQUEE, ...MARQUEE, ...MARQUEE, ...MARQUEE].map((t, i) => (
            <span
              key={i}
              className="bb-heading mx-8 whitespace-nowrap text-lg font-extrabold text-black"
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      <section id="layanan" className="scroll-mt-20 bg-white px-5 pb-24 pt-16">
        <div className="mx-auto max-w-7xl">
          <SectionHeader label="Layanan Kami" judul="Grooming Lengkap" />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} />)
            ) : layanan.length === 0 ? (
              <p className="col-span-full text-center text-slate-500">
                Daftar layanan akan segera tersedia.
              </p>
            ) : (
              layananTampil.map((l, i) => {
                const Ikon = IKON_LAYANAN[i % IKON_LAYANAN.length];
                return (
                  <Reveal key={l.id_layanan} delay={(i % 3) * 120}>
                    <div className="group h-full rounded-3xl border-2 border-transparent bg-[#F2FAFF] p-7 shadow-md transition duration-300 hover:-translate-y-2 hover:border-[#00B2FF] hover:shadow-2xl">
                      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#00B2FF] text-slate-900 transition duration-300 group-hover:rotate-12 group-hover:scale-110">
                        <Ikon size={26} />
                      </span>
                      <h3 className="mt-5 text-xl font-bold text-slate-900">
                        {l.nama_layanan}
                      </h3>
                      <p className="bb-heading mt-2 text-2xl font-extrabold text-[#0077C8]">
                        {l.harga != null ? rupiah(l.harga) : "Hubungi kami"}
                      </p>
                      <Link
                        to={`/booking/${l.id_layanan}`}
                        className="mt-5 inline-flex items-center gap-2 font-bold text-slate-900 transition-all group-hover:gap-3 group-hover:text-[#0077C8]"
                      >
                        Booking sekarang <ArrowRight size={18} />
                      </Link>
                    </div>
                  </Reveal>
                );
              })
            )}
          </div>

          {!loading && layanan.length > 0 && (
            <Reveal className="mt-12 text-center">
              <Link
                to="/layanan"
                className="bb-shine inline-flex items-center gap-2 rounded-full bg-[#050505] px-8 py-3.5 font-bold text-white shadow-lg shadow-[#00B2FF]/40 transition hover:-translate-y-1 hover:shadow-xl"
              >
                Lihat Semua Layanan <ArrowRight size={18} />
              </Link>
            </Reveal>
          )}
        </div>
      </section>

      <VideoGrooming />

      <section id="produk" className="scroll-mt-20 bg-[#F2FAFF] px-5 py-24">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            label="Produk Kami"
            judul="Perlengkapan Terbaik untuk Hewan Kesayangan"
            teks="Dari makanan sampai aksesoris, temukan yang kamu butuhkan di sini."
          />

          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-3">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} />)
            ) : produkTampil.length === 0 ? (
              <p className="col-span-full text-center text-slate-500">
                Produk akan segera tersedia.
              </p>
            ) : (
              produkTampil.map((p, i) => {
                const habis = p.stok <= 0;
                return (
                  <div
                    key={p.kode_produk}
                    className="bb-pop group flex flex-col overflow-hidden rounded-3xl bg-white shadow-md transition duration-300 hover:-translate-y-2 hover:shadow-2xl"
                    style={{ animationDelay: `${(i % 8) * 70}ms` }}
                  >
                    <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-sky-100 to-blue-100">
                      {p.foto ? (
                        <img
                          src={`${API}/uploads/produk/${p.foto}`}
                          alt={p.nama_produk}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <div className="grid h-full w-full place-items-center text-6xl">
                          🐾
                        </div>
                      )}

                      {p.kategori && (
                        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[#0077C8] shadow">
                          {p.kategori}
                        </span>
                      )}

                      {habis && (
                        <div className="absolute inset-0 grid place-items-center bg-black/50 font-bold text-white">
                          Stok Habis
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="line-clamp-2 font-bold text-slate-900">
                        {p.nama_produk}
                      </h3>
                      <p className="bb-heading mt-1 text-lg font-extrabold text-[#0077C8]">
                        {p.harga != null ? rupiah(p.harga) : "Hubungi kami"}
                      </p>

                      {habis ? (
                        <span className="mt-4 rounded-xl bg-slate-200 py-2.5 text-center text-sm font-bold text-slate-500">
                          Belum tersedia
                        </span>
                      ) : (
                        <Link
                          to={`/pesan/${p.kode_produk}`}
                          className="bb-shine mt-4 flex items-center justify-center gap-2 rounded-xl bg-[#050505] py-2.5 text-sm font-bold text-white transition hover:bg-[#00B2FF] hover:text-black"
                        >
                          <MessageCircle size={16} /> Pesan
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {!loading && produk.length > 0 && (
            <Reveal className="mt-12 text-center">
              <Link
                to="/produk"
                className="bb-shine inline-flex items-center gap-2 rounded-full bg-[#050505] px-8 py-3.5 font-bold text-white shadow-lg shadow-[#00B2FF]/40 transition hover:-translate-y-1 hover:shadow-xl"
              >
                Lihat Semua Produk <ArrowRight size={18} />
              </Link>
            </Reveal>
          )}
        </div>
      </section>

      <section
        id="keunggulan"
        className="relative scroll-mt-20 overflow-hidden bg-slate-950 px-5 py-24"
      >
        <div className="bb-blob pointer-events-none absolute -left-20 top-0 h-72 w-72 rounded-full bg-[#00B2FF]/30 blur-3xl" />
        <div
          className="bb-blob pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-[#0066FF]/25 blur-3xl"
          style={{ animationDelay: "-7s" }}
        />

        <div className="relative mx-auto max-w-7xl">
          <SectionHeader
            terang
            label="Kenapa Kami"
            judul="Kenapa Memilih BigBoss Petshop?"
            teks="Kami ingin setiap hewan kesayangan mendapat perawatan terbaik."
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {KEUNGGULAN.map((k, i) => {
              const Ikon = k.ikon;
              return (
                <Reveal key={k.judul} delay={i * 120}>
                  <div className="group h-full rounded-3xl border border-white/10 bg-white/5 p-7 backdrop-blur transition duration-300 hover:-translate-y-2 hover:bg-white/10">
                    <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#00B2FF] text-slate-900 transition duration-300 group-hover:rotate-12">
                      <Ikon size={26} />
                    </span>
                    <h3 className="mt-5 text-lg font-bold text-white">
                      {k.judul}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      {k.teks}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white px-5 py-24">
        <div className="mx-auto max-w-5xl">
          <SectionHeader
            label="Mudah &amp; Cepat"
            judul="Cara Menikmati Layanan Kami"
            teks="Hanya tiga langkah sederhana."
          />

          <div className="relative grid gap-10 md:grid-cols-3">
            <div className="absolute left-[16%] right-[16%] top-8 hidden border-t-2 border-dashed border-[#00B2FF]/50 md:block" />

            {LANGKAH.map((l, i) => (
              <Reveal
                key={l.no}
                delay={i * 150}
                className="relative text-center"
              >
                <span className="bb-heading relative mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#00B2FF] text-2xl font-extrabold text-slate-900 shadow-lg ring-8 ring-white">
                  {l.no}
                </span>
                <h3 className="mt-5 text-xl font-bold text-slate-900">
                  {l.judul}
                </h3>
                <p className="mt-2 text-slate-600">{l.teks}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 pb-24">
        <Reveal>
          <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-[#00B2FF]/40 bg-[#050505] px-8 py-14 text-center shadow-2xl shadow-[#00B2FF]/20">
            <div className="bb-blob pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-[#00B2FF]/30 blur-3xl" />
            <PawPrint
              size={140}
              className="bb-float pointer-events-none absolute -left-6 -top-6 text-[#00B2FF]/20"
            />
            <PawPrint
              size={110}
              className="bb-float-slow pointer-events-none absolute -bottom-4 -right-4 text-[#00B2FF]/20"
            />

            <h2 className="relative text-3xl font-extrabold text-white md:text-5xl">
              Siap Memanjakan <span className="text-[#00B2FF]">Si Bulu?</span>
            </h2>
            <p className="relative mx-auto mt-4 max-w-xl text-slate-300">
              Hubungi kami sekarang dan dapatkan perawatan terbaik untuk hewan
              kesayanganmu.
            </p>
            <a
              href={waLink(
                "Halo BigBoss Petshop, saya ingin booking grooming.",
              )}
              target="_blank"
              rel="noreferrer"
              className="bb-shine relative mt-8 inline-flex items-center gap-2 rounded-full bg-[#00B2FF] px-8 py-4 font-bold text-black shadow-xl shadow-[#00B2FF]/30 transition hover:-translate-y-1 hover:bg-white"
            >
              <MessageCircle size={20} /> Chat via WhatsApp
            </a>
          </div>
        </Reveal>
      </section>

      <PublicFooter />

      <a
        href={waLink("Halo BigBoss Petshop, saya ingin bertanya.")}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat WhatsApp"
        className="fixed bottom-6 right-6 z-40 grid h-14 w-14 place-items-center rounded-full bg-green-500 text-white shadow-xl transition hover:scale-110"
      >
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-60" />
        <MessageCircle className="relative" />
      </a>

      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Kembali ke atas"
        className={`fixed bottom-24 right-6 z-40 grid h-11 w-11 place-items-center rounded-full bg-slate-900 text-white shadow-lg transition-all duration-300 hover:bg-[#00B2FF] ${
          tombolAtas
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        <ArrowUp size={20} />
      </button>
    </div>
  );
}
