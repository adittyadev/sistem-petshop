import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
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
  Phone,
  MapPin,
  Clock,
  Menu,
  X,
  ArrowUp,
  ArrowRight,
  MessageCircle,
} from "lucide-react";
import "./home.css";
import { getUser, hapusSesi } from "../../lib/auth";

const API = "http://localhost:5000";

// GANTI dengan data toko yang sebenarnya (ini hanya contoh)
const INFO = {
  alamat: "Padang, Sumatera Barat",
  jam: "Setiap hari, 09.00 – 21.00 WIB",
  telepon: "0812-3456-7890",
  whatsapp: "6281234567890", // format: 62 + nomor tanpa 0 di depan
};

const MENU = [
  { label: "Beranda", href: "#beranda" },
  { label: "Layanan", href: "#layanan" },
  { label: "Produk", href: "#produk" },
  { label: "Keunggulan", href: "#keunggulan" },
  { label: "Kontak", href: "#kontak" },
];

const MARQUEE = [
  "✂️ Grooming Profesional",
  "🦴 Makanan Hewan",
  "🛍️ Aksesoris Lucu",
  "💊 Obat & Vitamin",
  "🐾 Pelayanan Ramah",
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

const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
const waLink = (pesan) =>
  `https://wa.me/${INFO.whatsapp}?text=${encodeURIComponent(pesan)}`;

/* ---------- Komponen kecil ---------- */

// Muncul halus saat masuk layar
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

// Angka menghitung naik saat terlihat
function CountUp({ ke, durasi = 1200 }) {
  const ref = useRef(null);
  const [nilai, setNilai] = useState(0);
  const [mulai, setMulai] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setMulai(true);
          obs.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!mulai) return;
    let raf;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min((t - t0) / durasi, 1);
      setNilai(Math.round(ke * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mulai, ke, durasi]);

  return <span ref={ref}>{nilai}</span>;
}

function SectionHeader({ label, judul, teks, terang = false }) {
  return (
    <Reveal className="mx-auto mb-12 max-w-2xl text-center">
      <span
        className={`inline-block rounded-full px-4 py-1.5 text-sm font-bold ${
          terang
            ? "bg-white/10 text-[#FFE600]"
            : "bg-[#FFE600]/40 text-slate-900"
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

/* ---------- Navbar ---------- */

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [buka, setBuka] = useState(false);
  const [user, setUser] = useState(getUser());
  const isStaff = user && ["karyawan", "pimpinan"].includes(user.role);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const linkClass =
    "relative font-semibold text-slate-700 transition-colors hover:text-[#E91E8C] after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-0 after:bg-[#E91E8C] after:transition-all after:duration-300 hover:after:w-full";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || buka
          ? "bg-white/85 shadow-lg backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between px-5 transition-all duration-300 ${
          scrolled ? "h-16" : "h-20"
        }`}
      >
        <a href="#beranda" className="flex items-center gap-3">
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
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {MENU.map((m) => (
            <a key={m.href} href={m.href} className={linkClass}>
              {m.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              {isStaff && (
                <Link
                  to="/karyawan"
                  className="font-semibold text-slate-700 hover:text-[#E91E8C]"
                >
                  Panel
                </Link>
              )}
              <span className="text-sm font-semibold text-slate-600">
                Halo, {user.nama_lengkap?.split(" ")[0]}
              </span>
              <button
                onClick={() => {
                  hapusSesi();
                  setUser(null);
                }}
                className="rounded-full border-2 border-slate-900 px-4 py-2 text-sm font-bold text-slate-900 transition hover:bg-slate-900 hover:text-white"
              >
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="font-semibold text-slate-700 hover:text-[#E91E8C]"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="bb-shine rounded-full bg-[#E91E8C] px-5 py-2.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                Daftar
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setBuka(!buka)}
          className="grid h-10 w-10 place-items-center rounded-xl bg-white shadow md:hidden"
          aria-label="Menu"
        >
          {buka ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {buka && (
        <div className="bb-fade-down border-t bg-white px-5 pb-5 md:hidden">
          {MENU.map((m) => (
            <a
              key={m.href}
              href={m.href}
              onClick={() => setBuka(false)}
              className="block border-b border-slate-100 py-3 font-semibold text-slate-700"
            >
              {m.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}

/* ---------- Halaman ---------- */

export default function Home() {
  const [produk, setProduk] = useState([]);
  const [layanan, setLayanan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [kategori, setKategori] = useState("Semua");
  const [semua, setSemua] = useState(false);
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

  const daftarKategori = [
    "Semua",
    ...new Set(produk.map((p) => p.kategori).filter(Boolean)),
  ];
  const tersaring =
    kategori === "Semua"
      ? produk
      : produk.filter((p) => p.kategori === kategori);
  const tampil = semua ? tersaring : tersaring.slice(0, 8);

  return (
    <div className="bb-home overflow-x-hidden bg-white text-slate-800">
      <Navbar />

      {/* ================= HERO ================= */}
      <section
        id="beranda"
        className="relative overflow-hidden bg-[#FFFDF0] pb-24 pt-28 md:pb-32 md:pt-36"
      >
        <div className="bb-blob pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#FFE600]/50 blur-3xl" />
        <div
          className="bb-blob pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-[#E91E8C]/25 blur-3xl"
          style={{ animationDelay: "-6s" }}
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 md:grid-cols-2">
          <div>
            <span className="bb-fade-up inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#E91E8C] shadow">
              <Sparkles size={16} /> Petshop &amp; Grooming di Padang
            </span>

            <h1
              className="bb-fade-up mt-6 text-4xl font-extrabold leading-tight text-slate-900 md:text-6xl"
              style={{ animationDelay: "0.15s" }}
            >
              Rawat Si Bulu dengan{" "}
              <span className="bb-underline text-[#E91E8C]">Sepenuh Hati</span>
            </h1>

            <p
              className="bb-fade-up mt-6 max-w-xl text-lg text-slate-600"
              style={{ animationDelay: "0.3s" }}
            >
              Grooming profesional, makanan, aksesoris, dan perlengkapan hewan
              kesayangan. Semua ada di BigBoss Petshop.
            </p>

            <div
              className="bb-fade-up mt-8 flex flex-wrap gap-4"
              style={{ animationDelay: "0.45s" }}
            >
              <a
                href="#layanan"
                className="bb-shine inline-flex items-center gap-2 rounded-full bg-[#E91E8C] px-7 py-3.5 font-bold text-white shadow-lg shadow-pink-300/50 transition hover:-translate-y-1 hover:shadow-xl"
              >
                Booking Grooming <ArrowRight size={18} />
              </a>
              <a
                href="#produk"
                className="inline-flex items-center gap-2 rounded-full border-2 border-slate-900 px-7 py-3.5 font-bold text-slate-900 transition hover:-translate-y-1 hover:bg-slate-900 hover:text-white"
              >
                Lihat Produk
              </a>
            </div>

            <div
              className="bb-fade-up mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-slate-600"
              style={{ animationDelay: "0.6s" }}
            >
              <span>✅ Produk lengkap</span>
              <span>✅ Grooming profesional</span>
              <span>✅ Harga jelas</span>
            </div>
          </div>

          {/* Visual hero */}
          <div
            className="bb-fade-up relative mx-auto aspect-square w-full max-w-md"
            style={{ animationDelay: "0.3s" }}
          >
            <div className="absolute inset-6 rounded-full bg-gradient-to-br from-[#FFE600] to-[#FFB800] shadow-2xl" />
            <div className="bb-spin-slow absolute inset-0 rounded-full border-2 border-dashed border-[#E91E8C]/50" />

            <div className="absolute inset-0 grid place-items-center">
              <span className="bb-float select-none text-[9rem] drop-shadow-xl md:text-[11rem]">
                🐶
              </span>
            </div>

            <span
              className="bb-float-slow absolute right-0 top-10 grid h-20 w-20 select-none place-items-center rounded-full bg-white text-5xl shadow-xl"
              style={{ animationDelay: "-2s" }}
            >
              🐱
            </span>
            <span className="bb-float absolute bottom-16 left-2 grid h-16 w-16 select-none place-items-center rounded-full bg-white text-4xl shadow-xl">
              🦴
            </span>
            <span
              className="bb-float-slow absolute bottom-0 left-[38%] grid h-14 w-14 select-none place-items-center rounded-full bg-white text-3xl shadow-xl"
              style={{ animationDelay: "-4s" }}
            >
              🐟
            </span>

            <div
              className="bb-float absolute -left-2 top-8 flex items-center gap-3 rounded-2xl bg-white/90 px-4 py-3 shadow-xl backdrop-blur"
              style={{ animationDelay: "-1s" }}
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#E91E8C] text-white">
                <Scissors size={20} />
              </span>
              <span className="leading-tight">
                <span className="block font-bold text-slate-900">Grooming</span>
                <span className="block text-xs text-slate-500">
                  Profesional
                </span>
              </span>
            </div>

            <div
              className="bb-float-slow absolute -right-2 bottom-24 flex items-center gap-3 rounded-2xl bg-white/90 px-4 py-3 shadow-xl backdrop-blur"
              style={{ animationDelay: "-3s" }}
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#FFE600] text-slate-900">
                <Package size={20} />
              </span>
              <span className="leading-tight">
                <span className="block font-bold text-slate-900">Produk</span>
                <span className="block text-xs text-slate-500">Lengkap</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= MARQUEE ================= */}
      <div className="relative z-10 -mt-8 overflow-hidden py-6">
        <div className="-mx-4 -rotate-1 bg-[#E91E8C] py-4 shadow-lg">
          <div className="bb-marquee-track">
            {[...MARQUEE, ...MARQUEE, ...MARQUEE, ...MARQUEE].map((t, i) => (
              <span
                key={i}
                className="bb-heading mx-8 whitespace-nowrap text-lg font-bold text-white"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ================= STATISTIK ================= */}
      <section className="mx-auto grid max-w-5xl grid-cols-3 gap-4 px-5 py-14 text-center">
        {[
          [produk.length, "Produk Tersedia"],
          [layanan.length, "Layanan Grooming"],
          [daftarKategori.length - 1, "Kategori Produk"],
        ].map(([n, label], i) => (
          <Reveal key={label} delay={i * 120}>
            <p className="bb-heading text-4xl font-extrabold text-[#E91E8C] md:text-6xl">
              <CountUp ke={Math.max(n, 0)} />
              {n > 0 && "+"}
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-600 md:text-base">
              {label}
            </p>
          </Reveal>
        ))}
      </section>

      {/* ================= LAYANAN ================= */}
      <section id="layanan" className="scroll-mt-20 bg-white px-5 pb-24 pt-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            label="Layanan Kami"
            judul="Grooming Lengkap untuk Si Bulu"
            teks="Pilih layanan yang sesuai kebutuhan hewan kesayanganmu, lalu booking langsung lewat WhatsApp."
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} />)
            ) : layanan.length === 0 ? (
              <p className="col-span-full text-center text-slate-500">
                Daftar layanan akan segera tersedia.
              </p>
            ) : (
              layanan.map((l, i) => {
                const Ikon = IKON_LAYANAN[i % IKON_LAYANAN.length];
                return (
                  <Reveal key={l.id_layanan} delay={(i % 3) * 120}>
                    <div className="group h-full rounded-3xl border-2 border-transparent bg-[#FFFDF0] p-7 shadow-md transition duration-300 hover:-translate-y-2 hover:border-[#E91E8C] hover:shadow-2xl">
                      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#FFE600] text-slate-900 transition duration-300 group-hover:rotate-12 group-hover:scale-110">
                        <Ikon size={26} />
                      </span>
                      <h3 className="mt-5 text-xl font-bold text-slate-900">
                        {l.nama_layanan}
                      </h3>
                      <p className="bb-heading mt-2 text-2xl font-extrabold text-[#E91E8C]">
                        {l.harga != null ? rupiah(l.harga) : "Hubungi kami"}
                      </p>
                      <a
                        href={waLink(
                          `Halo BigBoss Petshop, saya ingin booking grooming: ${l.nama_layanan}`,
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-5 inline-flex items-center gap-2 font-bold text-slate-900 transition-all group-hover:gap-3 group-hover:text-[#E91E8C]"
                      >
                        Booking sekarang <ArrowRight size={18} />
                      </a>
                    </div>
                  </Reveal>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* ================= PRODUK ================= */}
      <section id="produk" className="scroll-mt-20 bg-[#FFFDF0] px-5 py-24">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            label="Produk Kami"
            judul="Perlengkapan Terbaik untuk Hewan Kesayangan"
            teks="Dari makanan sampai aksesoris, temukan yang kamu butuhkan di sini."
          />

          {daftarKategori.length > 1 && (
            <Reveal className="mb-10 flex flex-wrap justify-center gap-3">
              {daftarKategori.map((k) => (
                <button
                  key={k}
                  onClick={() => {
                    setKategori(k);
                    setSemua(false);
                  }}
                  className={`rounded-full px-5 py-2 text-sm font-bold transition duration-300 ${
                    kategori === k
                      ? "scale-105 bg-[#FFE600] text-slate-900 shadow-md"
                      : "bg-white text-slate-600 shadow hover:-translate-y-0.5 hover:text-[#E91E8C]"
                  }`}
                >
                  {k}
                </button>
              ))}
            </Reveal>
          )}

          <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} />)
            ) : tampil.length === 0 ? (
              <p className="col-span-full text-center text-slate-500">
                Produk akan segera tersedia.
              </p>
            ) : (
              tampil.map((p, i) => {
                const habis = p.stok <= 0;
                return (
                  <div
                    key={`${kategori}-${p.kode_produk}`}
                    className="bb-pop group flex flex-col overflow-hidden rounded-3xl bg-white shadow-md transition duration-300 hover:-translate-y-2 hover:shadow-2xl"
                    style={{ animationDelay: `${(i % 8) * 70}ms` }}
                  >
                    <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-yellow-100 to-pink-100">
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
                        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[#E91E8C] shadow">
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
                      <p className="bb-heading mt-1 text-lg font-extrabold text-[#E91E8C]">
                        {p.harga != null ? rupiah(p.harga) : "Hubungi kami"}
                      </p>

                      {habis ? (
                        <span className="mt-4 rounded-xl bg-slate-200 py-2.5 text-center text-sm font-bold text-slate-500">
                          Belum tersedia
                        </span>
                      ) : (
                        <a
                          href={waLink(
                            `Halo BigBoss Petshop, saya ingin memesan ${p.nama_produk} (${p.kode_produk})`,
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="bb-shine mt-4 flex items-center justify-center gap-2 rounded-xl bg-[#E91E8C] py-2.5 text-sm font-bold text-white transition hover:bg-[#c9157a]"
                        >
                          <MessageCircle size={16} /> Pesan
                        </a>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {tersaring.length > 8 && (
            <div className="mt-10 text-center">
              <button
                onClick={() => setSemua(!semua)}
                className="rounded-full border-2 border-slate-900 px-8 py-3 font-bold text-slate-900 transition hover:-translate-y-1 hover:bg-slate-900 hover:text-white"
              >
                {semua ? "Tampilkan lebih sedikit" : "Lihat lebih banyak"}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ================= KEUNGGULAN ================= */}
      <section
        id="keunggulan"
        className="relative scroll-mt-20 overflow-hidden bg-slate-950 px-5 py-24"
      >
        <div className="bb-blob pointer-events-none absolute -left-20 top-0 h-72 w-72 rounded-full bg-[#E91E8C]/30 blur-3xl" />
        <div
          className="bb-blob pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-[#FFE600]/20 blur-3xl"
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
                    <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#FFE600] text-slate-900 transition duration-300 group-hover:rotate-12">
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

      {/* ================= CARA BOOKING ================= */}
      <section className="bg-white px-5 py-24">
        <div className="mx-auto max-w-5xl">
          <SectionHeader
            label="Mudah &amp; Cepat"
            judul="Cara Menikmati Layanan Kami"
            teks="Hanya tiga langkah sederhana."
          />

          <div className="relative grid gap-10 md:grid-cols-3">
            <div className="absolute left-[16%] right-[16%] top-8 hidden border-t-2 border-dashed border-[#E91E8C]/40 md:block" />

            {LANGKAH.map((l, i) => (
              <Reveal
                key={l.no}
                delay={i * 150}
                className="relative text-center"
              >
                <span className="bb-heading relative mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#FFE600] text-2xl font-extrabold text-slate-900 shadow-lg ring-8 ring-white">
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

      {/* ================= CTA ================= */}
      <section className="px-5 pb-24">
        <Reveal>
          <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-[#FFE600] px-8 py-14 text-center shadow-2xl">
            <PawPrint
              size={140}
              className="bb-float pointer-events-none absolute -left-6 -top-6 text-[#E91E8C]/20"
            />
            <PawPrint
              size={110}
              className="bb-float-slow pointer-events-none absolute -bottom-4 -right-4 text-[#E91E8C]/20"
            />

            <h2 className="relative text-3xl font-extrabold text-slate-900 md:text-5xl">
              Siap Memanjakan Si Bulu?
            </h2>
            <p className="relative mx-auto mt-4 max-w-xl text-slate-800">
              Hubungi kami sekarang dan dapatkan perawatan terbaik untuk hewan
              kesayanganmu.
            </p>
            <a
              href={waLink(
                "Halo BigBoss Petshop, saya ingin booking grooming.",
              )}
              target="_blank"
              rel="noreferrer"
              className="bb-shine relative mt-8 inline-flex items-center gap-2 rounded-full bg-slate-900 px-8 py-4 font-bold text-white shadow-xl transition hover:-translate-y-1 hover:bg-[#E91E8C]"
            >
              <MessageCircle size={20} /> Chat via WhatsApp
            </a>
          </div>
        </Reveal>
      </section>

      {/* ================= FOOTER / KONTAK ================= */}
      <footer
        id="kontak"
        className="scroll-mt-20 bg-slate-950 px-5 pt-16 text-slate-300"
      >
        <div className="mx-auto grid max-w-7xl gap-10 pb-12 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#FFE600] text-slate-900">
                <PawPrint size={24} />
              </span>
              <span className="leading-tight">
                <span className="bb-heading block text-lg font-extrabold text-white">
                  BigBoss
                </span>
                <span className="block text-xs font-bold tracking-widest text-[#E91E8C]">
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
                <MapPin size={18} className="mt-0.5 shrink-0 text-[#FFE600]" />
                {INFO.alamat}
              </li>
              <li className="flex items-start gap-3">
                <Clock size={18} className="mt-0.5 shrink-0 text-[#FFE600]" />
                {INFO.jam}
              </li>
              <li className="flex items-start gap-3">
                <Phone size={18} className="mt-0.5 shrink-0 text-[#FFE600]" />
                {INFO.telepon}
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-bold text-white">Tautan</h3>
            <ul className="space-y-2 text-sm">
              {MENU.map((m) => (
                <li key={m.href}>
                  <a href={m.href} className="transition hover:text-[#FFE600]">
                    {m.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 border-t border-white/10 py-6 text-sm md:flex-row">
          <p>
            © {new Date().getFullYear()} BigBoss Petshop. Semua hak dilindungi.
          </p>
          <Link to="/karyawan" className="transition hover:text-[#FFE600]">
            Login Karyawan
          </Link>
        </div>
      </footer>

      {/* ================= TOMBOL MENGAMBANG ================= */}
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
        className={`fixed bottom-24 right-6 z-40 grid h-11 w-11 place-items-center rounded-full bg-slate-900 text-white shadow-lg transition-all duration-300 hover:bg-[#E91E8C] ${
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
