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
  ChevronDown,
  MapPin,
  Clock,
  Quote,
  CalendarCheck,
  ShieldCheck,
  Smartphone,
  CreditCard,
  ShoppingBag,
} from "lucide-react";
import "./home.css";
import Navbar from "../../components/publik/PublicNavbar";
import PublicFooter from "../../components/publik/PublicFooter";
import { API, INFO, rupiah, waLink } from "../../lib/publik";
import { getToken, getUser } from "../../lib/auth";
import ModalDetailProduk from "../../components/publik/ModalDetailProduk";
import Kartu3D from "../../components/publik/Kartu3D";

/* ================= DATA ================= */

const INFO_TOKO = {
  jam: INFO.jam,
  alamat: INFO.alamat,
  area: "Padang, Sumatera Barat",
};

const MARQUEE = [
  "Grooming Profesional",
  "Makanan Hewan",
  "Aksesoris Lucu",
  "Obat & Vitamin",
  "Pelayanan Ramah",
];

const IKON_LAYANAN = [Scissors, Sparkles, Droplets, Heart, Smile, Star];

const POIN_HERO = [
  { ikon: CalendarCheck, teks: "Booking 1 menit tanpa antre" },
  { ikon: Smartphone, teks: "Pantau status grooming online" },
  { ikon: ShieldCheck, teks: "Produk original & bergaransi" },
];

const NILAI_SISTEM = [
  {
    ikon: Smartphone,
    judul: "Pantau Status Real-Time",
    teks: "Cek progres grooming (Terdaftar, Diproses, hingga Selesai) langsung dari akunmu tanpa perlu bolak-balik telepon.",
  },
  {
    ikon: CalendarCheck,
    judul: "Booking Online Tanpa Antre",
    teks: "Amankan jadwal grooming dari rumah dalam 1 menit. Datang sesuai waktu, anabul langsung ditangani.",
  },
  {
    ikon: Package,
    judul: "Produk Terkurasi & Antar Padang",
    teks: "Makanan, vitamin, obat, hingga aksesoris terkurasi siap dipesan online dan diantar ke alamatmu di Kota Padang.",
  },
  {
    ikon: CreditCard,
    judul: "Pembayaran Fleksibel",
    teks: "Dukung pembayaran QRIS langsung dari HP maupun tunai di toko dengan struk digital yang rapi.",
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
    judul: "Booking atau Datang",
    teks: "Booking online lewat website ini atau langsung datang ke toko kami.",
  },
  {
    no: "3",
    judul: "Anabul Siap!",
    teks: "Hewan kesayanganmu pulang bersih, wangi, dan bahagia.",
  },
];

// SESUAIKAN jawabannya dengan kondisi toko yang sebenarnya
const FAQ = [
  {
    t: "Apakah harus booking dulu?",
    j: "Disarankan booking online lewat website agar tidak antre, tapi kamu juga bisa langsung datang ke toko.",
  },
  {
    t: "Hewan apa saja yang bisa digrooming?",
    j: "Kami fokus melayani grooming kucing. Untuk jenis hewan lain, silakan tanyakan langsung ke toko.",
  },
  {
    t: "Berapa lama proses grooming?",
    j: "Lama proses tergantung layanan dan kondisi anabul. Estimasi waktu akan diinformasikan saat booking.",
  },
  {
    t: "Bagaimana cara pembayaran?",
    j: "Pembayaran bisa tunai atau QRIS di toko.",
  },
];

const YOUTUBE_ID = "cn21CT7TB68";
const JUMLAH_BERANDA = 3;
const HURUF_BESAR = "BIGBOSS".split("");

/* ================= KOMPONEN KECIL ================= */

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
      {teks && (
        <p className={`mt-3 ${terang ? "text-slate-300" : "text-slate-600"}`}>
          {teks}
        </p>
      )}
    </Reveal>
  );
}

const Skeleton = () => (
  <div className="h-64 animate-pulse rounded-3xl bg-slate-200/70" />
);

/* ================= HERO ================= */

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

function HeroKucing({ testimoni }) {
  const ref = useRef(null);

  // Rating dihitung dari testimoni di database
  const jumlahUlasan = testimoni.length;
  const rataRating = jumlahUlasan
    ? testimoni.reduce((s, t) => s + Number(t.rating || 0), 0) / jumlahUlasan
    : 0;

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

      <div className="relative z-10 mx-auto grid min-h-screen max-w-7xl items-center gap-4 px-5 pb-6 pt-24 lg:grid-cols-2 lg:gap-8 lg:px-12 lg:pb-0 lg:pt-24">
        {/* ===== Kolom kiri: teks + CTA ===== */}
        <div className="bb-fade-up pb-4 lg:pb-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#00B2FF] px-3.5 py-1 text-xs font-extrabold text-black">
            <Sparkles size={14} /> Petshop &amp; Grooming Terpercaya di Padang
          </span>

          <h1 className="mt-4 text-4xl font-extrabold leading-[1.1] text-white sm:text-5xl xl:text-[3.4rem]">
            Anabul Pulang{" "}
            <span className="text-[#00B2FF]">
              Bersih, Wangi &amp; Bebas Stres.
            </span>
          </h1>

          <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-300">
            Grooming profesional &amp; kebutuhan hewan terlengkap dalam satu
            platform. Booking 1 menit, pantau status perawatan langsung dari HP,
            atau pesan produk siap antar area Padang.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/#layanan"
              className="bb-shine inline-flex items-center gap-2 rounded-full bg-[#00B2FF] px-6 py-3 text-sm font-bold text-black shadow-lg shadow-[#00B2FF]/40 transition hover:-translate-y-1 hover:bg-white sm:text-base"
            >
              Booking Grooming Sekarang <ArrowRight size={18} />
            </Link>
            <Link
              to="/#produk"
              className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10 sm:text-base"
            >
              <Package size={18} /> Belanja Produk
            </Link>
          </div>

          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2.5">
            {POIN_HERO.map(({ ikon: Ikon, teks }) => (
              <li
                key={teks}
                className="flex items-center gap-2 text-sm font-semibold text-slate-200"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-[#00B2FF]/20 text-[#00B2FF]">
                  <Ikon size={15} />
                </span>
                {teks}
              </li>
            ))}
          </ul>

          <div className="mt-6 grid max-w-lg grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur">
            <div>
              {jumlahUlasan > 0 ? (
                <>
                  <p className="bb-heading text-xl font-extrabold text-[#00B2FF] sm:text-2xl">
                    {rataRating.toFixed(1)}/5
                  </p>
                  <p className="text-xs text-slate-400">
                    Dari {jumlahUlasan} ulasan
                  </p>
                </>
              ) : (
                <>
                  <p className="bb-heading text-xl font-extrabold text-[#00B2FF] sm:text-2xl">
                    Antar
                  </p>
                  <p className="text-xs text-slate-400">Area Kota Padang</p>
                </>
              )}
            </div>
            <div className="border-x border-white/10 px-3">
              <p className="bb-heading text-xl font-extrabold text-white sm:text-2xl">
                1 Menit
              </p>
              <p className="text-xs text-slate-400">Booking online</p>
            </div>
            <div>
              <p className="bb-heading text-xl font-extrabold text-[#00B2FF] sm:text-2xl">
                QRIS
              </p>
              <p className="text-xs text-slate-400">&amp; Tunai di toko</p>
            </div>
          </div>
        </div>

        {/* ===== Kolom kanan: kucing + tulisan BIGBOSS samar ===== */}
        <div className="relative flex h-[320px] items-end justify-center self-center sm:h-[400px] lg:h-[520px] lg:self-end xl:h-[580px]">
          <div
            aria-hidden="true"
            className="bb-hero-text pointer-events-none absolute inset-x-0 bottom-[22%] flex select-none justify-center"
          >
            <span
              className="flex font-black leading-none tracking-tighter text-[#00B2FF]/30"
              style={{ fontSize: "clamp(3rem, 8.5vw, 8rem)" }}
            >
              {HURUF_BESAR.map((h, i) => (
                <span
                  key={i}
                  className="bb-letter inline-block"
                  style={{ animationDelay: `${0.15 + i * 0.09}s` }}
                >
                  {h}
                </span>
              ))}
            </span>
          </div>

          <div className="bb-hero-cat pointer-events-none relative h-[88%]">
            <div className="bb-cat-in h-full">
              <div className="bb-cat-float h-full">
                <KucingSVG />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= SECTION ================= */

function BarInfo() {
  const item = [
    { ikon: Clock, teks: INFO_TOKO.jam },
    { ikon: MapPin, teks: INFO_TOKO.area },
    { ikon: CalendarCheck, teks: "Booking online tanpa antre" },
    { ikon: Tag, teks: "Harga transparan" },
  ];
  return (
    <section className="bg-white px-5 pt-14">
      <div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {item.map(({ ikon: Ikon, teks }) => (
          <div
            key={teks}
            className="flex items-center gap-3 rounded-2xl bg-[#F2FAFF] px-5 py-4"
          >
            <Ikon size={20} className="shrink-0 text-[#0077C8]" />
            <span className="text-sm font-semibold text-slate-800">{teks}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Layanan({ loading, layanan }) {
  const tampil = layanan.slice(0, JUMLAH_BERANDA);

  return (
    <section id="layanan" className="scroll-mt-20 bg-white px-5 pb-24 pt-16">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          label="Layanan Kami"
          judul="Grooming Lengkap"
          teks="Pilih layanan, booking, dan biarkan kami yang merawat anabulmu."
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} />)
          ) : layanan.length === 0 ? (
            <p className="col-span-full text-center text-slate-500">
              Daftar layanan akan segera tersedia.
            </p>
          ) : (
            tampil.map((l, i) => {
              const Ikon = IKON_LAYANAN[i % IKON_LAYANAN.length];
              return (
                <Reveal
                  key={l.id_layanan}
                  delay={(i % 3) * 120}
                  className="h-full"
                >
                  <Kartu3D className="rounded-3xl">
                    <div className="bb-preserve group h-full rounded-3xl border-2 border-transparent bg-[#F2FAFF] p-7 shadow-md transition duration-300 hover:border-[#00B2FF] hover:shadow-2xl hover:shadow-[#00B2FF]/30">
                      <div className="bb-z-lg inline-block">
                        <span
                          className="bb-ikon-float grid h-14 w-14 place-items-center rounded-2xl bg-[#00B2FF] text-slate-900 shadow-lg shadow-[#00B2FF]/40"
                          style={{ animationDelay: `${i * 0.4}s` }}
                        >
                          <Ikon size={26} />
                        </span>
                      </div>

                      <h3 className="bb-z-md mt-5 text-xl font-bold text-slate-900">
                        {l.nama_layanan}
                      </h3>
                      <p className="bb-heading bb-z-md mt-2 text-2xl font-extrabold text-[#0077C8]">
                        {l.harga != null ? rupiah(l.harga) : "Hubungi kami"}
                      </p>

                      <div className="bb-z-sm">
                        {l.harga != null ? (
                          <Link
                            to={`/booking/${l.id_layanan}`}
                            className="mt-5 inline-flex items-center gap-2 font-bold text-slate-900 transition-all group-hover:gap-3 group-hover:text-[#0077C8]"
                          >
                            Booking sekarang <ArrowRight size={18} />
                          </Link>
                        ) : (
                          <a
                            href={waLink(
                              `Halo BigBoss Petshop, saya ingin tanya harga layanan ${l.nama_layanan}.`,
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-5 inline-flex items-center gap-2 font-bold text-slate-900 transition-all group-hover:gap-3 group-hover:text-[#0077C8]"
                          >
                            Tanya via WhatsApp <ArrowRight size={18} />
                          </a>
                        )}
                      </div>
                    </div>
                  </Kartu3D>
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
  );
}

function Produk({ loading, produk, onPilih }) {
  const tampil = produk.slice(0, JUMLAH_BERANDA);

  return (
    <section id="produk" className="scroll-mt-20 bg-[#F2FAFF] px-5 py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          label="Produk Kami"
          judul="Perlengkapan Terbaik untuk Hewan Kesayangan"
          teks="Dari makanan sampai aksesoris, temukan yang kamu butuhkan di sini."
        />

        <div className="mx-auto grid max-w-5xl grid-cols-1 items-stretch gap-6 md:grid-cols-3">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} />)
          ) : tampil.length === 0 ? (
            <p className="col-span-full text-center text-slate-500">
              Produk akan segera tersedia.
            </p>
          ) : (
            tampil.map((p, i) => {
              const habis = p.stok <= 0;
              const tanpaHarga = p.harga == null;
              return (
                <Kartu3D
                  key={p.kode_produk}
                  wrapClassName="bb-flip-in"
                  style={{ animationDelay: `${(i % 8) * 120}ms` }}
                  className="rounded-3xl"
                >
                  <div className="bb-preserve group flex h-full flex-col rounded-3xl bg-white shadow-md transition duration-300 hover:shadow-2xl hover:shadow-[#00B2FF]/30">
                    <div className="relative aspect-square overflow-hidden rounded-t-3xl bg-gradient-to-br from-sky-100 to-blue-100">
                      {p.foto ? (
                        <img
                          src={`${API}/uploads/produk/${p.foto}`}
                          alt={p.nama_produk}
                          loading="lazy"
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

                    <div className="bb-z-md flex flex-1 flex-col p-5">
                      <h3 className="line-clamp-2 font-bold text-slate-900">
                        {p.nama_produk}
                      </h3>
                      <p className="bb-heading mt-1 text-lg font-extrabold text-[#0077C8]">
                        {p.harga != null ? rupiah(p.harga) : "Hubungi kami"}
                      </p>
                      {!habis && (
                        <p className="mt-1 text-xs text-slate-500">
                          Stok tersedia: {p.stok}
                        </p>
                      )}

                      <div className="mt-auto">
                        {habis ? (
                          <span className="mt-4 block rounded-xl bg-slate-200 py-2.5 text-center text-sm font-bold text-slate-500">
                            Belum tersedia
                          </span>
                        ) : tanpaHarga ? (
                          <a
                            href={waLink(
                              `Halo BigBoss Petshop, saya ingin tanya harga produk ${p.nama_produk}.`,
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-4 block rounded-xl bg-[#050505] py-2.5 text-center text-sm font-bold text-white transition hover:bg-[#00B2FF] hover:text-black"
                          >
                            Tanya via WhatsApp
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onPilih(p)}
                            className="bb-shine mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#050505] py-2.5 text-sm font-bold text-white transition hover:bg-[#00B2FF] hover:text-black"
                          >
                            <ShoppingBag size={16} />
                            Pesan Sekarang
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </Kartu3D>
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
  );
}

function CaraBooking() {
  return (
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
            <Reveal key={l.no} delay={i * 150} className="relative text-center">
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
  );
}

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
    <section className="bg-[#F2FAFF] px-5 py-24">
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

        <p className="mt-10 text-center font-semibold text-slate-600">
          Lihat bagaimana kami merawat anabul kesayangan Anda.
        </p>
      </div>
    </section>
  );
}

// Testimoni diambil langsung dari database (data nyata pelanggan)
function Testimoni({ data, setData }) {
  const [bukaForm, setBukaForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [isi, setIsi] = useState("");
  const [kirim, setKirim] = useState(false);
  const [pesan, setPesan] = useState(null);

  const user = getUser();
  const token = getToken();
  const bisaTulis = Boolean(token && user?.role === "pelanggan");

  const submitTestimoni = async (e) => {
    e.preventDefault();
    if (!isi.trim() || !bisaTulis) return;
    setKirim(true);
    setPesan(null);

    try {
      const res = await fetch(`${API}/api/testimoni`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating, isi: isi.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setPesan({
          ok: false,
          teks: json.message || "Gagal mengirim testimoni",
        });
        return;
      }

      setData((prev) => [json.data, ...prev]);
      setIsi("");
      setRating(5);
      setBukaForm(false);
      setPesan({ ok: true, teks: json.message });
    } catch {
      setPesan({ ok: false, teks: "Gagal menghubungi server" });
    } finally {
      setKirim(false);
    }
  };

  return (
    <section className="bg-white px-5 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          label="Kata Mereka"
          judul="Dipercaya Pecinta Hewan di Padang"
          teks="Cerita dari pelanggan yang sudah mempercayakan anabulnya pada kami."
        />

        {data.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-3xl bg-[#F2FAFF] p-8 text-center">
            <p className="font-semibold text-slate-700">
              Belum ada testimoni dari pelanggan.
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Jadilah pelanggan pertama yang membagikan pengalaman bersama
              BigBoss Petshop!
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {data.map((t, i) => (
              <Reveal key={t.id} delay={(i % 3) * 120}>
                <figure className="h-full rounded-3xl bg-[#F2FAFF] p-7 shadow-md">
                  <Quote size={28} className="text-[#00B2FF]" />
                  <div className="mt-3 flex gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, k) => (
                      <Star
                        key={k}
                        size={16}
                        fill={k < t.rating ? "currentColor" : "none"}
                      />
                    ))}
                  </div>
                  <blockquote className="mt-3 text-slate-700">
                    {t.isi}
                  </blockquote>
                  <figcaption className="mt-4 flex items-center gap-3">
                    {t.foto ? (
                      <img
                        src={`${API}/uploads/pelanggan/${t.foto}`}
                        alt={t.namapelanggan}
                        className="h-9 w-9 rounded-full object-cover"
                      />
                    ) : (
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-[#00B2FF] text-sm font-bold text-slate-900">
                        {t.namapelanggan.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <span className="text-sm font-bold text-slate-900">
                      {t.namapelanggan}
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        )}

        {/* Tulis testimoni nyata */}
        <div className="mt-10 text-center">
          {pesan && (
            <p
              className={`mb-4 text-sm font-semibold ${
                pesan.ok ? "text-green-600" : "text-red-600"
              }`}
            >
              {pesan.teks}
            </p>
          )}

          {bisaTulis ? (
            !bukaForm ? (
              <button
                type="button"
                onClick={() => setBukaForm(true)}
                className="rounded-full border-2 border-[#050505] px-6 py-2.5 text-sm font-bold text-[#050505] transition hover:bg-[#050505] hover:text-white"
              >
                Tulis Testimoni Saya
              </button>
            ) : (
              <form
                onSubmit={submitTestimoni}
                className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-[#F2FAFF] p-6 text-left shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="font-bold text-slate-900">
                    Bagikan Pengalamanmu
                  </p>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => {
                      const nilai = i + 1;
                      return (
                        <button
                          key={nilai}
                          type="button"
                          onClick={() => setRating(nilai)}
                          aria-label={`Rating ${nilai} bintang`}
                          className="text-amber-400 transition hover:scale-110"
                        >
                          <Star
                            size={18}
                            fill={nilai <= rating ? "currentColor" : "none"}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <textarea
                  rows={3}
                  maxLength={500}
                  value={isi}
                  onChange={(e) => setIsi(e.target.value)}
                  placeholder="Ceritakan pengalamanmu di BigBoss Petshop..."
                  className="mt-3 w-full rounded-2xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-[#00B2FF] focus:ring-2 focus:ring-[#00B2FF]/20"
                  required
                />

                <div className="mt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setBukaForm(false)}
                    className="rounded-full px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-200"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={kirim || !isi.trim()}
                    className="rounded-full bg-[#050505] px-6 py-2 text-sm font-bold text-white transition hover:bg-[#00B2FF] hover:text-black disabled:opacity-50"
                  >
                    {kirim ? "Mengirim..." : "Kirim Testimoni"}
                  </button>
                </div>
              </form>
            )
          ) : (
            <p className="text-sm text-slate-500">
              Sudah pernah berbelanja atau grooming?{" "}
              <Link
                to="/login"
                className="font-bold text-[#0077C8] hover:underline"
              >
                Masuk untuk tulis testimoni
              </Link>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

// Gabungan "Nilai Lebih" dan "Kenapa Memilih" (sebelumnya isinya mirip)
function KenapaKami() {
  return (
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
          teks="Pengalaman petshop modern agar kamu tenang, hemat waktu, dan anabul selalu terawat."
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {NILAI_SISTEM.map(({ ikon: Ikon, judul, teks }, i) => (
            <Reveal key={judul} delay={i * 120}>
              <div className="group h-full rounded-3xl border border-white/10 bg-white/5 p-7 backdrop-blur transition duration-300 hover:-translate-y-2 hover:bg-white/10">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#00B2FF] text-slate-900 transition duration-300 group-hover:rotate-12">
                  <Ikon size={26} />
                </span>
                <h3 className="mt-5 text-lg font-bold text-white">{judul}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {teks}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section className="bg-[#F2FAFF] px-5 py-24">
      <div className="mx-auto max-w-3xl">
        <SectionHeader label="FAQ" judul="Pertanyaan yang Sering Ditanyakan" />
        <div className="space-y-3">
          {FAQ.map((f) => (
            <details
              key={f.t}
              className="group rounded-2xl bg-white p-5 shadow-sm"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between font-bold text-slate-900">
                {f.t}
                <ChevronDown
                  size={20}
                  className="transition group-open:rotate-180"
                />
              </summary>
              <p className="mt-3 text-slate-600">{f.j}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function CtaPenutup() {
  return (
    <section className="px-5 py-24">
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
            Siap Memanjakan <span className="text-[#00B2FF]">Anabul?</span>
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-slate-300">
            Booking grooming sekarang dan dapatkan perawatan terbaik untuk hewan
            kesayanganmu.
          </p>

          <div className="relative mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/#layanan"
              className="bb-shine inline-flex items-center gap-2 rounded-full bg-[#00B2FF] px-8 py-4 font-bold text-black shadow-xl shadow-[#00B2FF]/30 transition hover:-translate-y-1 hover:bg-white"
            >
              <CalendarCheck size={20} /> Booking Sekarang
            </Link>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                INFO_TOKO.alamat,
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/40 px-8 py-4 font-bold text-white transition hover:bg-white/10"
            >
              <MapPin size={20} /> Lihat Lokasi
            </a>
          </div>

          <p className="relative mt-5 text-sm text-slate-400">
            {INFO_TOKO.jam} · {INFO_TOKO.alamat}
          </p>
        </div>
      </Reveal>
    </section>
  );
}

/* ================= HALAMAN ================= */

export default function Home() {
  const { hash } = useLocation();
  const [produk, setProduk] = useState([]);
  const [layanan, setLayanan] = useState([]);
  const [testimoni, setTestimoni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tombolAtas, setTombolAtas] = useState(false);
  const [produkDipilih, setProdukDipilih] = useState(null);

  useEffect(() => {
    document.title = "BigBoss Petshop";

    const html = document.documentElement;
    const lama = html.style.scrollBehavior;
    html.style.scrollBehavior = "smooth";

    const ambil = (url) =>
      fetch(`${API}${url}`)
        .then((r) => r.json())
        .catch(() => ({ data: [] }));

    Promise.all([
      ambil("/api/produk"),
      ambil("/api/layanan"),
      ambil("/api/testimoni"),
    ])
      .then(([p, l, t]) => {
        setProduk(p.data || []);
        setLayanan(l.data || []);
        setTestimoni(t.data || []);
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

  return (
    <div className="bb-home overflow-x-hidden bg-white text-slate-800">
      <Navbar />

      {/* 1. Hero */}
      <HeroKucing testimoni={testimoni} />

      {/* 2. Marquee */}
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

      {/* 3. Info toko */}
      <BarInfo />

      {/* 4. Layanan grooming */}
      <Layanan loading={loading} layanan={layanan} />

      {/* 5. Produk */}
      <Produk loading={loading} produk={produk} onPilih={setProdukDipilih} />

      {/* 6. Cara booking */}
      <CaraBooking />

      {/* 7. Video */}
      <VideoGrooming />

      {/* 8. Testimoni */}
      <Testimoni data={testimoni} setData={setTestimoni} />

      {/* 9. Kenapa kami */}
      <KenapaKami />

      {/* 10. FAQ */}
      <Faq />

      {/* 11. CTA penutup + lokasi */}
      <CtaPenutup />

      <PublicFooter />

      {/* Tombol kembali ke atas */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Kembali ke atas"
        className={`fixed bottom-6 right-6 z-40 grid h-11 w-11 place-items-center rounded-full bg-slate-900 text-white shadow-lg transition-all duration-300 hover:bg-[#00B2FF] hover:text-black ${
          tombolAtas
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        <ArrowUp size={20} />
      </button>

      {produkDipilih && (
        <ModalDetailProduk
          key={produkDipilih.kode_produk}
          produk={produkDipilih}
          onTutup={() => setProdukDipilih(null)}
        />
      )}
    </div>
  );
}
