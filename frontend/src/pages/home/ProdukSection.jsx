import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, PawPrint } from "lucide-react";
import { API, rupiah, waLink } from "../../lib/publik";
import "./produkSection.css";

// jumlah produk di carousel Home (ganjil supaya lengkungannya simetris)
const JUMLAH_TAMPIL = 5;

/* Satu produk di dalam lengkungan carousel */
function ItemProduk({ p, offset, fase, onKlik }) {
  const [fotoRusak, setFotoRusak] = useState(false);
  const jarak = Math.abs(offset);

  const kelas = [
    "pb-item",
    offset === 0 && "aktif",
    fase === 0 && "masuk",
    fase === 1 && "tahap",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      className={kelas}
      style={{ "--o": offset, "--a": jarak, zIndex: 20 - jarak }}
      onClick={() => onKlik(p)}
      aria-label={p.nama_produk}
      aria-current={offset === 0}
      tabIndex={offset === 0 ? 0 : -1}
    >
      <div className="pb-bingkai">
        {p.foto && !fotoRusak ? (
          <img
            data-foto-produk={p.kode_produk}
            src={`${API}/uploads/produk/${p.foto}`}
            alt=""
            draggable="false"
            loading="lazy"
            onError={() => setFotoRusak(true)}
          />
        ) : (
          <PawPrint size={80} strokeWidth={1.25} className="pb-paw" />
        )}
        {p.stok <= 0 && <span className="pb-label-habis">Stok habis</span>}
      </div>
    </button>
  );
}

export default function ProdukSection({ loading, produk }) {
  const navigate = useNavigate();
  // detail produk ditampilkan di halaman Produk (animasi yang sama)
  const bukaDetail = (p) =>
    navigate(`/produk?buka=${encodeURIComponent(p.kode_produk)}`);

  // produk yang masih ada stok diutamakan, lalu ambil 5 teratas
  const tampil = useMemo(
    () =>
      [...produk]
        .sort((a, b) => Number(b.stok > 0) - Number(a.stok > 0))
        .slice(0, JUMLAH_TAMPIL),
    [produk],
  );
  const total = tampil.length;

  const [idx, setIdx] = useState(0);
  // 0 = tersembunyi, 1 = animasi masuk (bertahap), 2 = selesai
  const [fase, setFase] = useState(0);
  const seksiRef = useRef(null);
  const awalX = useRef(null);
  const sudahGeser = useRef(false);

  // mulai dari produk tengah supaya kiri dan kanan seimbang
  useEffect(() => {
    setIdx(Math.max(Math.floor((total - 1) / 2), 0));
  }, [total]);

  // animasi masuk dimulai saat section terlihat di layar
  useEffect(() => {
    if (loading || total === 0 || fase !== 0) return;
    const el = seksiRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          obs.disconnect();
          setFase(1);
        }
      },
      { threshold: 0.25 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [loading, total, fase]);

  useEffect(() => {
    if (fase !== 1) return;
    const t = setTimeout(() => setFase(2), 1500);
    return () => clearTimeout(t);
  }, [fase]);

  const pindah = (arah) =>
    setIdx((i) => Math.min(Math.max(i + arah, 0), Math.max(total - 1, 0)));

  const onDown = (e) => {
    awalX.current = e.clientX;
    sudahGeser.current = false;
  };
  const onUp = (e) => {
    if (awalX.current == null) return;
    const dx = e.clientX - awalX.current;
    awalX.current = null;
    if (Math.abs(dx) > 50) {
      sudahGeser.current = true;
      pindah(dx < 0 ? 1 : -1);
    }
  };

  const bisaDibuka = (p) => p.stok > 0 && p.harga != null;

  const klikItem = (p) => {
    if (sudahGeser.current) return;
    const i = tampil.findIndex((x) => x.kode_produk === p.kode_produk);
    if (i !== idx) setIdx(i);
    else if (bisaDibuka(p)) bukaDetail(p);
  };

  const aktif = tampil[idx];
  const habis = aktif && aktif.stok <= 0;

  return (
    <section id="produk" className="pb" ref={seksiRef}>
      <div className="pb-wrap">
        <header className="pb-kepala">
          <div className="pb-teks">
            <span className="pb-kicker">Produk Pilihan</span>
            <h2 className="pb-judul">
              Temukan makanan yang ideal untuk hewan peliharaan Anda!
            </h2>
            <p className="pb-sub">
              Nutrisi lengkap dan perlengkapan terbaik, supaya si kesayangan
              selalu sehat dan ceria.
            </p>
          </div>
        </header>
      </div>

      {loading ? (
        <div className="pb-stage" aria-busy="true">
          {[-2, -1, 0, 1, 2].map((o) => (
            <div
              key={o}
              className="pb-item rangka"
              style={{ "--o": o, "--a": Math.abs(o) }}
            >
              <div className="pb-bingkai" />
            </div>
          ))}
        </div>
      ) : total === 0 ? (
        <p className="pb-kosong">Produk akan segera tersedia.</p>
      ) : (
        <>
          <div
            className="pb-stage"
            tabIndex={0}
            aria-label="Carousel produk, gunakan tombol panah kiri dan kanan"
            onPointerDown={onDown}
            onPointerUp={onUp}
            onPointerCancel={() => (awalX.current = null)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") pindah(1);
              if (e.key === "ArrowLeft") pindah(-1);
            }}
          >
            <div className="pb-panggung" />

            <button
              type="button"
              className="pb-panah kiri"
              onClick={() => pindah(-1)}
              disabled={idx === 0}
              aria-label="Produk sebelumnya"
            >
              <ChevronLeft />
            </button>
            <button
              type="button"
              className="pb-panah kanan"
              onClick={() => pindah(1)}
              disabled={idx === total - 1}
              aria-label="Produk berikutnya"
            >
              <ChevronRight />
            </button>

            {tampil.map((p, i) => (
              <ItemProduk
                key={p.kode_produk}
                p={p}
                offset={i - idx}
                fase={fase}
                onKlik={klikItem}
              />
            ))}
          </div>

          <div className="pb-bawah">
            <div className="pb-info" key={aktif.kode_produk}>
              <span className="pb-kat">{aktif.kategori}</span>
              <h3 className="pb-nama">{aktif.nama_produk}</h3>
              <div className="pb-aksi">
                <b className="pb-harga">
                  {aktif.harga != null ? rupiah(aktif.harga) : "Hubungi kami"}
                </b>
                {habis ? (
                  <span className="pb-tombol habis">Stok habis</span>
                ) : aktif.harga == null ? (
                  <a
                    className="pb-tombol"
                    href={waLink(
                      `Halo BigBoss Petshop, saya ingin tanya harga produk ${aktif.nama_produk}.`,
                    )}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Tanya harga
                  </a>
                ) : (
                  <button
                    type="button"
                    className="pb-tombol"
                    onClick={() => bukaDetail(aktif)}
                  >
                    Lihat detail
                  </button>
                )}
              </div>
            </div>

            {total > 1 && (
              <div className="pb-slider">
                <input
                  type="range"
                  min={0}
                  max={total - 1}
                  step={1}
                  value={idx}
                  onChange={(e) => setIdx(Number(e.target.value))}
                  aria-label="Geser untuk memilih produk"
                />
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
