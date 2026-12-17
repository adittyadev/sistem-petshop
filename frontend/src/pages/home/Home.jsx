import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  PawPrint,
  Star,
  Package,
  ArrowUp,
  ChevronDown,
  MapPin,
  Quote,
  CalendarCheck,
  Smartphone,
  CreditCard,
} from "lucide-react";
import "./home.css";
import Navbar from "../../components/publik/PublicNavbar";
import PublicFooter from "../../components/publik/PublicFooter";
import { API, INFO } from "../../lib/publik";
import { getToken, getUser } from "../../lib/auth";
import ModalDetailProduk from "../../components/publik/ModalDetailProduk";
import HeroSection from "./HeroSection";
import ProdukSection from "./ProdukSection";
import GroomingSection from "./GroomingSection";
import useScrollHalus from "../../lib/useScrollHalus";

/* ================= DATA ================= */

const INFO_TOKO = {
  jam: INFO.jam,
  alamat: INFO.alamat,
};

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

function SectionHeader({ label, judul, teks }) {
  return (
    <Reveal className="mx-auto mb-12 max-w-2xl text-center">
      <span className="inline-block rounded-full bg-white/10 px-4 py-1.5 text-sm font-bold text-[#FFE600]">
        {label}
      </span>
      <h2 className="mt-4 text-3xl font-extrabold text-white md:text-4xl">
        {judul}
      </h2>
      {teks && <p className="mt-3 text-slate-300">{teks}</p>}
    </Reveal>
  );
}

/* ================= SECTION ================= */

function CaraBooking() {
  return (
    <section className="px-5 py-24">
      <div className="mx-auto max-w-5xl">
        <SectionHeader
          label="Mudah &amp; Cepat"
          judul="Cara Menikmati Layanan Kami"
          teks="Hanya tiga langkah sederhana."
        />

        <div className="relative grid gap-10 md:grid-cols-3">
          <div className="absolute left-[16%] right-[16%] top-8 hidden border-t-2 border-dashed border-[#FFE600]/50 md:block" />

          {LANGKAH.map((l, i) => (
            <Reveal key={l.no} delay={i * 150} className="relative text-center">
              <span className="bb-heading relative mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#FFE600] text-2xl font-extrabold text-slate-900 shadow-lg ring-8 ring-[#0B0B0F]">
                {l.no}
              </span>
              <h3 className="mt-5 text-xl font-bold text-white">{l.judul}</h3>
              <p className="mt-2 text-slate-300">{l.teks}</p>
            </Reveal>
          ))}
        </div>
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
    <section className="px-5 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          label="Kata Mereka"
          judul="Dipercaya Pecinta Hewan di Padang"
          teks="Cerita dari pelanggan yang sudah mempercayakan anabulnya pada kami."
        />

        {data.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-white/5 p-8 text-center">
            <p className="font-semibold text-slate-200">
              Belum ada testimoni dari pelanggan.
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Jadilah pelanggan pertama yang membagikan pengalaman bersama
              BigBoss Petshop!
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {data.map((t, i) => (
              <Reveal key={t.id} delay={(i % 3) * 120}>
                <figure className="h-full rounded-3xl border border-white/10 bg-white/5 p-7">
                  <Quote size={28} className="text-[#FFE600]" />
                  <div className="mt-3 flex gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, k) => (
                      <Star
                        key={k}
                        size={16}
                        fill={k < t.rating ? "currentColor" : "none"}
                      />
                    ))}
                  </div>
                  <blockquote className="mt-3 text-slate-300">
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
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-[#FFE600] text-sm font-bold text-slate-900">
                        {t.namapelanggan.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <span className="text-sm font-bold text-white">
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
                className="rounded-full border-2 border-white px-6 py-2.5 text-sm font-bold text-white transition hover:bg-white hover:text-black"
              >
                Tulis Testimoni Saya
              </button>
            ) : (
              <form
                onSubmit={submitTestimoni}
                className="mx-auto max-w-lg rounded-3xl border border-white/10 bg-white/5 p-6 text-left"
              >
                <div className="flex items-center justify-between">
                  <p className="font-bold text-white">Bagikan Pengalamanmu</p>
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
                  className="mt-3 w-full rounded-2xl border border-white/15 bg-white/5 p-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FFE600] focus:ring-2 focus:ring-[#FFE600]/20"
                  required
                />

                <div className="mt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setBukaForm(false)}
                    className="rounded-full px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-white/10"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={kirim || !isi.trim()}
                    className="rounded-full bg-[#FFE600] px-6 py-2 text-sm font-bold text-black transition hover:bg-white hover:text-black disabled:opacity-50"
                  >
                    {kirim ? "Mengirim..." : "Kirim Testimoni"}
                  </button>
                </div>
              </form>
            )
          ) : (
            <p className="text-sm text-slate-400">
              Sudah pernah berbelanja atau grooming?{" "}
              <Link
                to="/login"
                className="font-bold text-[#FFE600] hover:underline"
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
    <section id="keunggulan" className="relative scroll-mt-20 px-5 py-24">
      <div className="relative mx-auto max-w-7xl">
        <SectionHeader
          label="Kenapa Kami"
          judul="Kenapa Memilih BigBoss Petshop?"
          teks="Pengalaman petshop modern agar kamu tenang, hemat waktu, dan anabul selalu terawat."
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {NILAI_SISTEM.map(({ ikon: Ikon, judul, teks }, i) => (
            <Reveal key={judul} delay={i * 120}>
              <div className="group h-full rounded-3xl border border-white/10 bg-white/5 p-7 backdrop-blur transition duration-300 hover:-translate-y-2 hover:bg-white/10">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#FFE600] text-slate-900 transition duration-300 group-hover:rotate-12">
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
    <section className="px-5 py-24">
      <div className="mx-auto max-w-3xl">
        <SectionHeader label="FAQ" judul="Pertanyaan yang Sering Ditanyakan" />
        <div className="space-y-3">
          {FAQ.map((f) => (
            <details
              key={f.t}
              className="group rounded-2xl border border-white/10 bg-white/5 p-5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between font-bold text-white">
                {f.t}
                <ChevronDown
                  size={20}
                  className="transition group-open:rotate-180"
                />
              </summary>
              <p className="mt-3 text-slate-300">{f.j}</p>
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
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-[#FFE600]/40 bg-white/5 px-8 py-14 text-center shadow-2xl shadow-[#FFE600]/20">
          <div className="bb-blob pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-[#FFE600]/30 blur-3xl" />
          <PawPrint
            size={140}
            className="bb-float pointer-events-none absolute -left-6 -top-6 text-[#FFE600]/20"
          />
          <PawPrint
            size={110}
            className="bb-float-slow pointer-events-none absolute -bottom-4 -right-4 text-[#FFE600]/20"
          />

          <h2 className="relative text-3xl font-extrabold text-white md:text-5xl">
            Siap Memanjakan <span className="text-[#FFE600]">Anabul?</span>
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-slate-300">
            Booking grooming sekarang dan dapatkan perawatan terbaik untuk hewan
            kesayanganmu.
          </p>

          <div className="relative mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/#layanan"
              className="bb-shine inline-flex items-center gap-2 rounded-full bg-[#FFE600] px-8 py-4 font-bold text-black shadow-xl shadow-[#FFE600]/30 transition hover:-translate-y-1 hover:bg-white"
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
  const lenisRef = useScrollHalus(); // scroll halus + parallax + progress bar

  useEffect(() => {
    document.title = "BigBoss Petshop";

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
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const el = document.getElementById(hash.slice(1));
    if (!el) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: -80 });
    else el.scrollIntoView();
  }, [hash]);

  return (
    <div className="bb-home overflow-x-hidden">
      <div className="bb-progres" aria-hidden="true" />
      <Navbar />

      {/* 1. Hero */}
      <HeroSection />

      {/* 2. Produk */}
      <ProdukSection
        loading={loading}
        produk={produk}
        onPilih={setProdukDipilih}
      />

      {/* 3. Grooming */}
      <GroomingSection loading={loading} layanan={layanan} />

      {/* 4. Cara booking */}
      <CaraBooking />

      {/* 5. Testimoni */}
      <Testimoni data={testimoni} setData={setTestimoni} />

      {/* 6. Kenapa kami */}
      <KenapaKami />

      {/* 7. FAQ */}
      <Faq />

      {/* 8. CTA penutup + lokasi */}
      <CtaPenutup />

      <PublicFooter />

      {/* Tombol kembali ke atas */}
      <button
        onClick={() =>
          lenisRef.current
            ? lenisRef.current.scrollTo(0)
            : window.scrollTo({ top: 0, behavior: "smooth" })
        }
        aria-label="Kembali ke atas"
        className={`fixed bottom-6 right-6 z-40 grid h-11 w-11 place-items-center rounded-full bg-[#FFE600] text-black shadow-lg transition-all duration-300 hover:bg-white ${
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
