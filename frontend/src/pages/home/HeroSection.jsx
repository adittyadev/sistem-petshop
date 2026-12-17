import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import "./heroSection.css";

// gambar: foto latar (wajib) | depan: PNG transparan objek utama (opsional)

const unsplash = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1920&q=80`;

const slides = [
  {
    kata: "GROOMING",
    gambar:
      "https://plus.unsplash.com/premium_photo-1664302568940-d7898b77b982?auto=format&fit=crop&w=1920&q=80", // ganti dengan deskripsi fotonya
    depan: "",
  },
  {
    kata: "PRODUK",
    gambar:
      "https://images.pexels.com/photos/5822458/pexels-photo-5822458.jpeg", // anjing duduk di pasir
    depan: "",
  },
  {
    kata: "ANABUL",
    gambar:
      "https://images.pexels.com/photos/33585483/pexels-photo-33585483.jpeg", // anjing hitam menatap kamera
    depan: "",
  },
  {
    kata: "BIGBOSS",
    gambar:
      "https://plus.unsplash.com/premium_photo-1661310166371-e520f4bcdbe5?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D", // anjing coklat mengibas air
    depan: "",
  },
];

const statistik = [
  { angka: "2K+", label: "Anabul Dimandikan" },
  { angka: "500+", label: "Produk Tersedia" },
  { angka: "5+", label: "Tahun Berpengalaman" },
];

const pad = (n) => String(n).padStart(2, "0");

export default function HeroSection() {
  const [aktif, setAktif] = useState(0);
  const berikut = (aktif + 1) % slides.length;

  useEffect(() => {
    const t = setInterval(() => setAktif((i) => (i + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, [aktif]);

  return (
    <section id="beranda" className="hs">
      <div className="hs-card">
        {/* Foto latar */}
        {slides.map((s, i) => (
          <img
            key={s.gambar}
            src={s.gambar}
            alt=""
            className={`hs-bg ${i === aktif ? "on" : ""}`}
          />
        ))}
        <div className="hs-shade" />

        <h1 className="sr-only">Anabul Bersih, Kamu Senang.</h1>

        {/* Tulisan raksasa (di belakang objek) */}
        <div className="hs-kata" aria-hidden="true" key={`k${aktif}`}>
          {slides[aktif].kata}
        </div>

        {/* Objek depan (menimpa tulisan) */}
        {slides.map(
          (s, i) =>
            s.depan && (
              <img
                key={s.depan}
                src={s.depan}
                alt=""
                className={`hs-depan ${i === aktif ? "on" : ""}`}
              />
            ),
        )}

        {/* Konten bawah */}
        <div className="hs-bawah">
          <div className="hs-kiri">
            <div className="hs-stats">
              {statistik.map((s) => (
                <div key={s.label}>
                  <strong>{s.angka}</strong>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>

            <div className="hs-aksi">
              <Link to="/#layanan" className="hs-cta">
                <span>Booking Grooming</span>
                <i>
                  <ArrowUpRight size={18} />
                </i>
              </Link>
              <p>
                Grooming, makanan, dan perlengkapan terbaik untuk anabul
                kesayanganmu di Padang.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="hs-preview"
            onClick={() => setAktif(berikut)}
            aria-label="Slide berikutnya"
          >
            <img src={slides[berikut].gambar} alt="" />
            <div className="hs-preview-info">
              <span>
                {pad(aktif + 1)}/{pad(slides.length)}
              </span>
              <div className="hs-bar">
                {slides.map((_, i) => (
                  <b key={i} className={i === aktif ? "on" : ""} />
                ))}
              </div>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
