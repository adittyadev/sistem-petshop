import { useState } from "react";
import { Link } from "react-router-dom";
import { PawPrint } from "lucide-react";
import AkordeonLayanan from "../../components/publik/AkordeonLayanan";
import "../../components/publik/layananPublik.css"; // kelas ly-* untuk akordeon
import "./groomingSection.css";

// Video grooming (YouTube). Punya rekaman sendiri? Taruh di public/videos/
// lalu isi VIDEO_FILE, contoh: "/videos/grooming.mp4"
const YOUTUBE_ID = "cn21CT7TB68";
const VIDEO_FILE = "";

// Foto dari Unsplash (Unsplash License)
const FOTO_KECIL =
  "https://images.unsplash.com/photo-1757617941756-8ff50cdc2ee1?fm=jpg&q=70&auto=format&fit=crop&w=600";

// Simpan foto pilihanmu sebagai public/images/grooming.jpg.
// Selama file itu belum ada, dipakai foto cadangan dari Unsplash.
const FOTO_GROOMING = "/images/grooming.jpg";
const FOTO_CADANGAN =
  "https://images.unsplash.com/photo-1574226215087-36007dad47b5?fm=jpg&q=70&auto=format&fit=crop&w=600";

const JUMLAH_LAYANAN = 5; // ubah jadi 3 kalau mau lebih ringkas

function Foto({ src, cadangan, alt, className }) {
  const [sumber, setSumber] = useState(src);
  const [gagal, setGagal] = useState(false);
  return (
    <div className={`gr-foto ${className}`}>
      {gagal ? (
        <PawPrint size={44} aria-hidden="true" />
      ) : (
        <img
          src={sumber}
          alt={alt}
          loading="lazy"
          onError={() =>
            cadangan && sumber !== cadangan
              ? setSumber(cadangan)
              : setGagal(true)
          }
        />
      )}
    </div>
  );
}

function Video() {
  return (
    <div className="gr-video">
      {VIDEO_FILE ? (
        <video src={VIDEO_FILE} autoPlay muted loop playsInline />
      ) : (
        <iframe
          src={`https://www.youtube.com/embed/${YOUTUBE_ID}?autoplay=1&mute=1&loop=1&playlist=${YOUTUBE_ID}&controls=0&rel=0&iv_load_policy=3&disablekb=1&fs=0&playsinline=1`}
          title="Video grooming kucing"
          loading="lazy"
          allow="autoplay; encrypted-media"
          tabIndex={-1}
        />
      )}
    </div>
  );
}

export default function GroomingSection({ loading, layanan }) {
  return (
    <section id="layanan" className="gr">
      <div className="gr-wrap">
        <div className="gr-galeri">
          <Video />
          <Foto
            src={FOTO_KECIL}
            alt="Kucing putih berbulu lebat"
            className="gr-kecil"
          />
          <Foto
            src={FOTO_GROOMING}
            cadangan={FOTO_CADANGAN}
            alt="Kucing sedang grooming"
            className="gr-kecil"
          />
        </div>

        <div className="gr-konten">
          <h2 className="gr-judul bb-heading">
            Perawatan Terbaik untuk Anabulmu
          </h2>
          <p className="gr-sub">
            Ditangani dengan lembut dan sabar, supaya anabul tetap nyaman.
          </p>

          {loading ? (
            <ul className="ly-daftar" aria-busy="true">
              {Array.from({ length: 4 }).map((_, i) => (
                <li key={i} className="ly-rangka" />
              ))}
            </ul>
          ) : layanan.length === 0 ? (
            <p className="gr-kosong">Daftar layanan akan segera tersedia.</p>
          ) : (
            <AkordeonLayanan layanan={layanan.slice(0, JUMLAH_LAYANAN)} />
          )}

          <Link to="/layanan" className="gr-tombol">
            Lihat Semua Layanan
          </Link>
        </div>
      </div>
    </section>
  );
}
