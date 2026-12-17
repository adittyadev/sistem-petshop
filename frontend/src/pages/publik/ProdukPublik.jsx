import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  PawPrint,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ArrowLeft,
  ShoppingCart,
  ShoppingBag,
  Star,
  Package,
  MessageSquare,
  Send,
  Search,
  X,
} from "lucide-react";
import PublikLayout from "../../components/publik/PublikLayout";
import { API, rupiah, waLink } from "../../lib/publik";
import { getToken, getUser } from "../../lib/auth";
import { useKeranjang } from "../../context/keranjangContext";
import { terbangKeKeranjang } from "../../lib/animasiKeranjang";
import "../../components/publik/produkPublik.css";

const JANGKAUAN = 4; // produk yang terlihat di kiri/kanan produk aktif
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

const tanggalUlasan = (t) =>
  t
    ? new Date(t).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

/* Satu produk di dalam lengkungan carousel */
function ItemProduk({ p, offset, fase, onKlik }) {
  const [fotoRusak, setFotoRusak] = useState(false);
  const jarak = Math.abs(offset);

  const kelas = [
    "pk-item",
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
      tabIndex={jarak > 1 ? -1 : 0}
    >
      {/* .pk-p digerakkan langsung oleh scroll (carousel -> detail) */}
      <div className="pk-p">
        <div className="pk-bingkai">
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
            <PawPrint size={88} strokeWidth={1.25} className="pk-paw" />
          )}
          {p.stok <= 0 && <span className="pk-habis-label">Stok habis</span>}
        </div>
      </div>
    </button>
  );
}

function Bintang({ nilai, ukuran = 16 }) {
  return (
    <div className="flex items-center gap-0.5 text-amber-400">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={ukuran}
          fill={i < Math.round(nilai) ? "currentColor" : "none"}
        />
      ))}
    </div>
  );
}

export default function ProdukPublik() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { tambah, jumlahDi } = useKeranjang();

  const [produk, setProduk] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [percobaan, setPercobaan] = useState(0);
  const [idx, setIdx] = useState(0);
  // 0 = tersembunyi, 1 = animasi masuk (bertahap), 2 = selesai
  const [fase, setFase] = useState(0);
  const [dalamDetail, setDalamDetail] = useState(false);
  const [cari, setCari] = useState("");
  const [fokus, setFokus] = useState(false);

  // ulasan
  const [ulasan, setUlasan] = useState([]);
  const [loadingUlasan, setLoadingUlasan] = useState(false);
  const [ratingBaru, setRatingBaru] = useState(5);
  const [komentarBaru, setKomentarBaru] = useState("");
  const [kirim, setKirim] = useState(false);
  const [pesanUlasan, setPesanUlasan] = useState(null);

  const ppRef = useRef(null);
  const trackRef = useRef(null);
  const heroRef = useRef(null);
  const pRef = useRef(0); // progres scroll 0..1

  const user = getUser();
  const token = getToken();
  const bisaUlas = Boolean(token && user?.role === "pelanggan");

  useEffect(() => {
    document.title = "Produk | BigBoss Petshop";
  }, []);

  useEffect(() => {
    let batal = false;

    fetch(`${API}/api/produk`)
      .then((r) => r.json())
      .then((json) => {
        if (batal) return;
        if (!json.success) throw new Error(json.message);
        setProduk(json.data);
        setError("");
      })
      .catch(() => {
        if (!batal) setError("Gagal memuat produk. Coba lagi sebentar lagi.");
      })
      .finally(() => {
        if (!batal) setLoading(false);
      });

    return () => {
      batal = true;
    };
  }, [percobaan]);

  // urutan mengikuti API (terbaru lebih dulu)
  const tampil = produk;
  const total = tampil.length;
  const aktif = tampil[idx];
  const kodeAktif = aktif?.kode_produk;

  // animasi masuk, sekali saja setelah data siap
  useEffect(() => {
    if (loading || error || fase !== 0) return;
    const t1 = setTimeout(() => setFase(1), 80);
    const t2 = setTimeout(() => setFase(2), 1600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [loading, error, fase]);

  // ulasan dimuat begitu transisi ke detail dimulai
  useEffect(() => {
    if (!dalamDetail || !kodeAktif) return;
    let batal = false;
    setLoadingUlasan(true);
    setUlasan([]);
    setPesanUlasan(null);

    fetch(`${API}/api/ulasan/${kodeAktif}`)
      .then((r) => r.json())
      .then((json) => {
        if (!batal) setUlasan(json.success ? json.data || [] : []);
      })
      .catch(() => {
        if (!batal) setUlasan([]);
      })
      .finally(() => {
        if (!batal) setLoadingUlasan(false);
      });

    return () => {
      batal = true;
    };
  }, [dalamDetail, kodeAktif]);

  const rataRating = useMemo(() => {
    if (ulasan.length === 0) return 0;
    const jumlah = ulasan.reduce((s, u) => s + Number(u.rating || 0), 0);
    return Number((jumlah / ulasan.length).toFixed(1));
  }, [ulasan]);

  // pencarian: tampilkan maksimal 6 hasil, pilih = carousel loncat ke produk itu
  const hasil = useMemo(() => {
    const kata = cari.trim().toLowerCase();
    if (!kata) return [];
    return produk
      .map((p, i) => ({ p, i }))
      .filter(
        ({ p }) =>
          (p.nama_produk || "").toLowerCase().includes(kata) ||
          (p.kode_produk || "").toLowerCase().includes(kata) ||
          (p.kategori || "").toLowerCase().includes(kata),
      )
      .slice(0, 6);
  }, [produk, cari]);

  const pilihHasil = (i) => {
    setIdx(i);
    setCari("");
    setFokus(false);
    document.activeElement?.blur?.();
  };

  /* ---------- scroll: panggung dipaku, progres 0..1 mengatur animasi ---------- */
  const ukur = useCallback(() => {
    const track = trackRef.current;
    if (!track) return { mulai: 0, akhir: 0 };
    const mulai = track.getBoundingClientRect().top + window.scrollY;
    const akhir = mulai + Math.max(track.offsetHeight - window.innerHeight, 1);
    return { mulai, akhir };
  }, []);

  const hitung = useCallback(() => {
    const pp = ppRef.current;
    const hero = heroRef.current;
    if (!pp || !hero) return;
    const { mulai, akhir } = ukur();
    const y = window.scrollY;
    const p = clamp((y - mulai) / (akhir - mulai), 0, 1);

    pRef.current = p;
    pp.style.setProperty("--p", p.toFixed(4));
    pp.classList.toggle("buka", p > 0.15);
    hero.classList.toggle("pin", y > mulai && y < akhir);
    hero.classList.toggle("akhir", y >= akhir);
    setDalamDetail(p > 0.15);
  }, [ukur]);

  // jalankan ulang saat tinggi track berubah (selesai memuat)
  useEffect(() => {
    hitung();
  }, [hitung, loading, total, error]);

  // animasi scroll halus (seperti scrollTo-nya Ciao)
  const tw = useRef({ id: 0, jalan: false });
  const geser = useCallback((target, durasi = 1100) => {
    cancelAnimationFrame(tw.current.id);
    const dari = window.scrollY;
    if (Math.abs(target - dari) < 1) return;
    const t0 = performance.now();
    tw.current.jalan = true;
    const langkah = (t) => {
      const k = Math.min((t - t0) / durasi, 1);
      const e = 1 - Math.pow(1 - k, 3);
      window.scrollTo({ top: dari + (target - dari) * e, behavior: "instant" });
      if (k < 1) tw.current.id = requestAnimationFrame(langkah);
      else tw.current.jalan = false;
    };
    tw.current.id = requestAnimationFrame(langkah);
  }, []);

  const pindah = useCallback(
    (arah) => setIdx((i) => clamp(i + arah, 0, Math.max(total - 1, 0))),
    [total],
  );

  const bukaDetail = useCallback(() => geser(ukur().akhir), [geser, ukur]);
  const tutupDetail = useCallback(() => geser(ukur().mulai), [geser, ukur]);

  const aksi = useRef({});
  aksi.current = { total, pindah, geser, ukur, bukaDetail, tutupDetail };

  useEffect(() => {
    let raf = 0;
    let idle = 0;
    let terakhirScroll = 0;
    let terakhirWheel = 0;

    // setelah berhenti scroll, rapikan ke carousel atau detail (snap)
    const snap = () => {
      const a = aksi.current;
      if (a.total === 0 || tw.current.jalan) return;
      const { mulai, akhir } = a.ukur();
      const y = window.scrollY;
      if (y > mulai + 2 && y < akhir - 2) {
        a.geser(pRef.current < 0.5 ? mulai : akhir, 700);
      }
    };

    const onScroll = () => {
      terakhirScroll = Date.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(hitung);
      clearTimeout(idle);
      idle = setTimeout(snap, 160);
    };

    // roda mouse: satu putaran = satu loncatan penuh ke carousel/detail
    const onWheel = (e) => {
      const a = aksi.current;
      if (a.total === 0) return;
      const { mulai, akhir } = a.ukur();
      const y = window.scrollY;
      const now = Date.now();

      if (tw.current.jalan) {
        e.preventDefault();
        return;
      }
      if (y > akhir + 2) return; // di bagian komentar: scroll biasa

      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        if (y > mulai + 2 || now - terakhirWheel < 350) return;
        terakhirWheel = now;
        a.pindah(e.deltaX > 0 ? 1 : -1);
        return;
      }

      if (e.deltaY > 8 && y < akhir - 2) {
        e.preventDefault();
        a.geser(akhir);
      } else if (e.deltaY < -8 && y > mulai + 2 && now - terakhirScroll > 700) {
        e.preventDefault();
        a.geser(mulai);
      }
    };

    const onKey = (e) => {
      if (["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName)) return;
      const a = aksi.current;
      if (a.total === 0) return;
      const { mulai, akhir } = a.ukur();
      const y = window.scrollY;

      if (e.key === "ArrowDown" && y < akhir - 2) {
        e.preventDefault();
        a.geser(akhir);
      } else if (
        (e.key === "ArrowUp" || e.key === "Escape") &&
        y > mulai + 2 &&
        y <= akhir + 2
      ) {
        e.preventDefault();
        a.geser(mulai);
      } else if (y <= mulai + 2) {
        if (e.key === "ArrowRight") a.pindah(1);
        if (e.key === "ArrowLeft") a.pindah(-1);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", hitung);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    hitung();

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(tw.current.id);
      clearTimeout(idle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", hitung);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
    };
  }, [hitung]);

  // datang dari Home (?buka=KODE): pilih produknya, lalu otomatis masuk ke detail
  const kodeDariHome = searchParams.get("buka");
  const sudahDibuka = useRef(false);
  useEffect(() => {
    if (!kodeDariHome || sudahDibuka.current) return;
    if (loading || error || total === 0) return;

    const i = produk.findIndex((p) => p.kode_produk === kodeDariHome);
    if (i < 0) {
      sudahDibuka.current = true;
      setSearchParams({}, { replace: true });
      return;
    }
    setIdx(i);
    // tunggu animasi masuk carousel selesai dulu, baru geser ke detail
    const t = setTimeout(() => {
      sudahDibuka.current = true;
      aksi.current.bukaDetail();
      setSearchParams({}, { replace: true });
    }, 1500);
    return () => clearTimeout(t);
  }, [kodeDariHome, loading, error, total, produk, setSearchParams]);

  // geser kiri-kanan dengan mouse / jari untuk ganti produk
  // (geser vertikal ditangani browser sebagai scroll biasa)
  const awalX = useRef(null);
  const sudahGeser = useRef(false);
  const onDown = (e) => {
    awalX.current = e.clientX;
    sudahGeser.current = false;
  };
  const onUp = (e) => {
    if (awalX.current == null) return;
    const dx = e.clientX - awalX.current;
    awalX.current = null;
    if (pRef.current > 0.02) return;
    if (Math.abs(dx) > 50) {
      sudahGeser.current = true;
      pindah(dx < 0 ? 1 : -1);
    }
  };

  const klikItem = (p) => {
    if (sudahGeser.current || pRef.current > 0.02) return;
    const i = tampil.findIndex((x) => x.kode_produk === p.kode_produk);
    if (i === idx) bukaDetail();
    else setIdx(i);
  };

  const muatUlang = () => {
    setLoading(true);
    setFase(0);
    setPercobaan((n) => n + 1);
  };

  /* ---------- aksi detail ---------- */
  const habis = aktif && aktif.stok <= 0;
  const penuh = aktif ? jumlahDi(aktif.kode_produk) >= aktif.stok : false;

  const tambahKeranjang = () => {
    if (!aktif) return;
    const el = document.querySelector(".pk-item.aktif .pk-bingkai");
    if (tambah(aktif)) terbangKeKeranjang(aktif.kode_produk, el);
  };

  const kirimKomentar = async (e) => {
    e.preventDefault();
    const teks = komentarBaru.trim();
    if (!teks || !bisaUlas || !kodeAktif) return;

    setKirim(true);
    setPesanUlasan(null);

    try {
      const res = await fetch(`${API}/api/ulasan/${kodeAktif}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating: ratingBaru, komentar: teks }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setPesanUlasan({
          ok: false,
          teks: json.message || "Gagal mengirim ulasan",
        });
        return;
      }

      setUlasan((prev) => [json.data, ...prev]);
      setKomentarBaru("");
      setRatingBaru(5);
      setPesanUlasan({ ok: true, teks: "Ulasan berhasil dikirim!" });
    } catch {
      setPesanUlasan({ ok: false, teks: "Gagal menghubungi server" });
    } finally {
      setKirim(false);
    }
  };

  const kosong = loading || Boolean(error) || total === 0;

  return (
    <PublikLayout>
      <section ref={ppRef} className="pp">
        <div ref={trackRef} className={`pk-track ${kosong ? "kosong" : ""}`}>
          <div ref={heroRef} className="pk-hero">
            {error ? (
              <div className="pk-status">
                <div>
                  <p className="galat">{error}</p>
                  <button type="button" onClick={muatUlang}>
                    Coba lagi
                  </button>
                </div>
              </div>
            ) : loading ? (
              <div className="pk-stage" aria-busy="true">
                {[-2, -1, 0, 1, 2].map((o) => (
                  <div
                    key={o}
                    className="pk-item rangka"
                    style={{ "--o": o, "--a": Math.abs(o) }}
                  >
                    <div className="pk-p">
                      <div className="pk-bingkai" />
                    </div>
                  </div>
                ))}
              </div>
            ) : total === 0 ? (
              <div className="pk-status">
                <p>Produk akan segera tersedia.</p>
              </div>
            ) : (
              <>
                <div
                  className="pk-stage"
                  onPointerDown={onDown}
                  onPointerUp={onUp}
                  onPointerCancel={() => (awalX.current = null)}
                >
                  <div className="pk-panggung" />

                  <button
                    type="button"
                    className="pk-panah kiri"
                    onClick={() => pindah(-1)}
                    disabled={idx === 0}
                    aria-label="Produk sebelumnya"
                  >
                    <ChevronLeft />
                  </button>
                  <button
                    type="button"
                    className="pk-panah kanan"
                    onClick={() => pindah(1)}
                    disabled={idx === total - 1}
                    aria-label="Produk berikutnya"
                  >
                    <ChevronRight />
                  </button>

                  {tampil.map((p, i) => {
                    const offset = i - idx;
                    if (Math.abs(offset) > JANGKAUAN) return null;
                    return (
                      <ItemProduk
                        key={p.kode_produk}
                        p={p}
                        offset={offset}
                        fase={fase}
                        onKlik={klikItem}
                      />
                    );
                  })}
                </div>

                {/* ===== Pencarian produk (memudar saat scroll ke detail) ===== */}
                <div className="pk-cari" onWheel={(e) => e.stopPropagation()}>
                  <label className="pk-cari-kotak">
                    <Search size={18} />
                    <input
                      type="search"
                      value={cari}
                      onChange={(e) => setCari(e.target.value)}
                      onFocus={() => setFokus(true)}
                      onBlur={() => setFokus(false)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && hasil[0])
                          pilihHasil(hasil[0].i);
                        if (e.key === "Escape") {
                          setCari("");
                          e.currentTarget.blur();
                        }
                      }}
                      placeholder="Cari produk..."
                      aria-label="Cari produk"
                      autoComplete="off"
                    />
                    {cari && (
                      <button
                        type="button"
                        aria-label="Hapus pencarian"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => setCari("")}
                      >
                        <X size={16} />
                      </button>
                    )}
                  </label>

                  {fokus && cari.trim() && (
                    <ul
                      className="pk-hasil"
                      role="listbox"
                      onMouseDown={(e) => e.preventDefault()}
                    >
                      {hasil.length === 0 ? (
                        <li className="pk-hasil-kosong">
                          Produk tidak ditemukan.
                        </li>
                      ) : (
                        hasil.map(({ p, i }) => (
                          <li key={p.kode_produk}>
                            <button type="button" onClick={() => pilihHasil(i)}>
                              {p.foto ? (
                                <img
                                  src={`${API}/uploads/produk/${p.foto}`}
                                  alt=""
                                  loading="lazy"
                                />
                              ) : (
                                <span className="pk-hasil-paw">
                                  <PawPrint size={18} />
                                </span>
                              )}
                              <span className="pk-hasil-teks">
                                <b>{p.nama_produk}</b>
                                <small>
                                  {p.kategori}
                                  {p.harga != null && ` · ${rupiah(p.harga)}`}
                                </small>
                              </span>
                            </button>
                          </li>
                        ))
                      )}
                    </ul>
                  )}
                </div>

                {/* ===== Carousel: nama, harga, slider (memudar saat scroll) ===== */}
                <div className="pk-bawah">
                  <div className="pk-info" key={aktif.kode_produk}>
                    <span className="pk-kat">{aktif.kategori}</span>
                    <h1 className="pk-nama">{aktif.nama_produk}</h1>
                    <div className="pk-aksi">
                      <b className="pk-harga">
                        {aktif.harga != null
                          ? rupiah(aktif.harga)
                          : "Hubungi kami"}
                      </b>
                      <button
                        type="button"
                        className="pk-tombol"
                        onClick={bukaDetail}
                      >
                        Lihat Detail
                      </button>
                    </div>
                  </div>

                  <div className="pk-slider">
                    <input
                      type="range"
                      min={0}
                      max={Math.max(total - 1, 0)}
                      step={1}
                      value={idx}
                      onChange={(e) => setIdx(Number(e.target.value))}
                      aria-label="Geser untuk memilih produk"
                    />
                    <p className="pk-hitung">
                      {idx + 1} dari {total} produk &middot; scroll ke bawah
                      untuk detail
                      <ChevronDown size={14} />
                    </p>
                  </div>
                </div>

                {/* ===== Detail: muncul bergantian mengikuti scroll ===== */}
                <button
                  type="button"
                  className="pk-kembali"
                  onClick={tutupDetail}
                >
                  <ArrowLeft size={16} /> Semua produk
                </button>

                <div className="pk-detail">
                  <span className="pk-kat">{aktif.kategori}</span>
                  <h2 className="pk-nama">{aktif.nama_produk}</h2>
                  <b className="pk-harga">
                    {aktif.harga != null ? rupiah(aktif.harga) : "Hubungi kami"}
                  </b>

                  <div className="pk-meta">
                    <span className={`pk-stok ${habis ? "habis" : ""}`}>
                      <Package size={14} />
                      {habis ? "Stok habis" : `Stok tersedia: ${aktif.stok}`}
                    </span>
                    <div className="flex items-center gap-2 text-sm text-white/60">
                      <Bintang nilai={rataRating} />
                      {ulasan.length > 0 ? (
                        <span>
                          <b className="text-white">{rataRating.toFixed(1)}</b>{" "}
                          ({ulasan.length} ulasan)
                        </span>
                      ) : (
                        <span>Belum ada rating</span>
                      )}
                    </div>
                  </div>

                  <p className="pk-deskripsi">{aktif.deskripsi || ""}</p>

                  <div className="pk-tombol-baris">
                    {aktif.harga == null ? (
                      <a
                        className="pk-tombol biru"
                        href={waLink(
                          `Halo BigBoss Petshop, saya ingin tanya harga produk ${aktif.nama_produk}.`,
                        )}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Tanya Harga
                      </a>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="pk-tombol"
                          onClick={tambahKeranjang}
                          disabled={habis || penuh}
                        >
                          <ShoppingCart size={18} />
                          {penuh && !habis
                            ? "Maksimal stok"
                            : "Tambah ke Keranjang"}
                        </button>
                        <button
                          type="button"
                          className="pk-tombol biru"
                          onClick={() =>
                            navigate(`/pesan/${aktif.kode_produk}`)
                          }
                          disabled={habis}
                        >
                          <ShoppingBag size={18} />
                          Checkout
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="pk-turun">
                  Komentar pelanggan
                  <ChevronDown size={18} />
                </div>
              </>
            )}
          </div>
        </div>

        {/* ===== Komentar pelanggan: layar berikutnya setelah detail ===== */}
        {!kosong && (
          <section className="pk-ulasan" aria-label="Komentar pelanggan">
            <div className="mx-auto max-w-3xl">
              <h2 className="flex items-center gap-2 text-xl font-bold">
                <MessageSquare size={20} className="text-[#FFE600]" />
                Komentar Pelanggan
              </h2>

              <div className="mt-5 space-y-3">
                {loadingUlasan ? (
                  <p className="py-4 text-sm text-white/50">Memuat ulasan...</p>
                ) : ulasan.length === 0 ? (
                  <p className="pk-ulasan-kartu p-4 text-sm text-white/60">
                    Belum ada komentar untuk produk ini.
                  </p>
                ) : (
                  ulasan.map((u) => (
                    <div key={u.id} className="pk-ulasan-kartu p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold">
                          {u.namapelanggan || "Pelanggan"}
                        </span>
                        <Bintang nilai={u.rating} ukuran={13} />
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-white/75">
                        {u.komentar}
                      </p>
                      <p className="mt-2 text-xs text-white/40">
                        {tanggalUlasan(u.created_at)}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {bisaUlas ? (
                <form
                  onSubmit={kirimKomentar}
                  className="pk-ulasan-kartu mt-6 p-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-white/70">
                      Beri rating:
                    </span>
                    <div className="flex items-center">
                      {Array.from({ length: 5 }).map((_, i) => {
                        const nilai = i + 1;
                        return (
                          <button
                            key={nilai}
                            type="button"
                            onClick={() => setRatingBaru(nilai)}
                            aria-label={`Beri ${nilai} bintang`}
                            className="grid h-9 w-9 place-items-center text-amber-400 transition hover:scale-110"
                          >
                            <Star
                              size={20}
                              fill={
                                nilai <= ratingBaru ? "currentColor" : "none"
                              }
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-3 flex gap-2">
                    <input
                      type="text"
                      value={komentarBaru}
                      onChange={(e) => setKomentarBaru(e.target.value)}
                      maxLength={500}
                      placeholder="Tulis komentar tentang produk ini..."
                      aria-label="Tulis komentar produk"
                      className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-base text-white outline-none transition placeholder:text-white/40 focus:border-[#FFE600] focus:ring-2 focus:ring-[#FFE600]/30 sm:text-sm"
                    />
                    <button
                      type="submit"
                      disabled={kirim || !komentarBaru.trim()}
                      aria-label="Kirim komentar"
                      className="grid w-12 shrink-0 place-items-center rounded-xl bg-white text-black transition hover:bg-[#FFE600] disabled:opacity-40"
                    >
                      <Send size={16} />
                    </button>
                  </div>

                  {pesanUlasan && (
                    <p
                      className={`mt-2 text-sm font-semibold ${
                        pesanUlasan.ok ? "text-green-400" : "text-red-400"
                      }`}
                    >
                      {pesanUlasan.teks}
                    </p>
                  )}
                </form>
              ) : (
                <p className="mt-6 text-sm text-white/60">
                  Ingin memberi ulasan?{" "}
                  <Link
                    to="/login"
                    className="font-bold text-[#FFE600] hover:underline"
                  >
                    Masuk sebagai pelanggan
                  </Link>
                </p>
              )}
            </div>
          </section>
        )}
      </section>
    </PublikLayout>
  );
}
