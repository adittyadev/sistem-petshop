import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Stethoscope,
  Check,
  RotateCcw,
  ShoppingCart,
  Info,
  Sparkles,
  X,
  Camera,
} from "lucide-react";
import Navbar from "../../components/publik/PublicNavbar";
import PublicFooter from "../../components/publik/PublicFooter";
import { useKeranjang } from "../../context/keranjangContext";
import { API, rupiah } from "../../lib/publik";
import CariKeluhan from "../../components/publik/CariKeluhan";
// Dipakai agar font Barlow Condensed ikut termuat, sama seperti halaman Layanan
import "../../components/publik/layananPublik.css";

const KELOMPOK = [
  { nama: "Gejala", teks: "Keluhan atau kondisi yang terlihat pada anabul" },
  { nama: "Makanan", teks: "Kebutuhan makan sesuai usia dan kondisi" },
  { nama: "Lainnya", teks: "Perawatan, kebersihan, dan perlengkapan" },
];

const FONT_JUDUL = "font-['Barlow_Condensed','Arial_Narrow',sans-serif]";

// "1,3,5" -> [1, 3, 5]
const bacaPilihan = (teks) =>
  (teks || "")
    .split(",")
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0);

export default function Diagnosa() {
  const [params, setParams] = useSearchParams();
  const [diagnosa, setDiagnosa] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dipilih, setDipilih] = useState(() =>
    bacaPilihan(params.get("pilih")),
  );
  const [hasil, setHasil] = useState([]);
  const [modalHasil, setModalHasil] = useState(false);
  const [mencari, setMencari] = useState(false);
  const [error, setError] = useState("");
  const { tambah, jumlahDi, totalItem, setTerbuka } = useKeranjang();

  const cariSaran = async (ids) => {
    if (ids.length === 0) return;
    setMencari(true);
    setError("");

    try {
      const res = await fetch(`${API}/api/diagnosa/saran`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message);

      setHasil(json.data || []);
      setModalHasil(true);
    } catch (e) {
      setError(e.message || "Gagal mengambil saran produk");
    } finally {
      setMencari(false);
    }
  };

  // Muat diagnosa; jika URL membawa pilihan, langsung tampilkan sarannya
  useEffect(() => {
    document.title = "Diagnosa | BigBoss Petshop";
    window.scrollTo(0, 0);
    const awal = bacaPilihan(params.get("pilih"));

    fetch(`${API}/api/diagnosa`)
      .then((r) => r.json())
      .then((j) => {
        const data = j.data || [];
        setDiagnosa(data);
        const valid = awal.filter((id) =>
          data.some((d) => d.id_diagnosa === id),
        );
        setDipilih(valid);
        if (valid.length) cariSaran(valid);
      })
      .catch(() => setDiagnosa([]))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Simpan pilihan ke URL: /diagnosa?pilih=1,3
  useEffect(() => {
    if (loading) return;
    setParams(dipilih.length ? { pilih: dipilih.join(",") } : {}, {
      replace: true,
    });
  }, [dipilih, loading, setParams]);

  // Kunci scroll halaman & tutup dengan Esc saat modal terbuka
  useEffect(() => {
    if (!modalHasil) return;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setModalHasil(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [modalHasil]);

  const perKelompok = useMemo(
    () =>
      KELOMPOK.map((k) => ({
        ...k,
        item: diagnosa.filter((d) => d.kelompok === k.nama),
      })).filter((k) => k.item.length > 0),
    [diagnosa],
  );

  const namaDipilih = diagnosa
    .filter((d) => dipilih.includes(d.id_diagnosa))
    .map((d) => d.nama_diagnosa);

  const toggle = (id) =>
    setDipilih((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const reset = () => {
    setDipilih([]);
    setHasil([]);
    setError("");
  };

  return (
    <div
      className="min-h-screen text-white"
      style={{
        background:
          "radial-gradient(ellipse 55% 30% at 85% 0%, rgba(0,178,255,.16), transparent 70%), radial-gradient(ellipse 50% 25% at 10% 60%, rgba(255,170,90,.10), transparent 70%), linear-gradient(180deg, #050505 0%, #0b0c0f 100%)",
      }}
    >
      <Navbar />

      {/* Kepala halaman */}
      <header className="px-5 pb-10 pt-32 md:pt-36">
        <div className="mx-auto max-w-5xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#FFE600]/40 bg-[#FFE600]/10 px-3.5 py-1.5 text-sm font-semibold text-[#FFE600]">
            <Stethoscope size={15} aria-hidden="true" /> Cek kebutuhan anabul
          </span>
          <h1
            className={`${FONT_JUDUL} mt-5 text-[clamp(2.6rem,8vw,5.5rem)] font-black italic uppercase leading-[0.92]`}
          >
            Apa yang sedang
            <br />
            dialami anabulmu?
          </h1>
          <p className="mt-5 max-w-lg text-white/60">
            Centang keluhan atau kebutuhan anabulmu, lalu kami tampilkan produk
            BigBoss Petshop yang paling sesuai.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3">
            <Link
              to="/diagnosa-foto"
              className="inline-flex items-center gap-2 rounded-xl bg-[#FFE600] px-6 py-3 font-bold text-[#050505] shadow-[0_0_30px_rgba(0,178,255,.3)] transition hover:-translate-y-0.5 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFE600]"
            >
              <Camera size={18} aria-hidden="true" /> Diagnosa lewat foto
            </Link>
            <span className="text-sm text-white/45">
              atau pilih keluhan di bawah
            </span>
          </div>
        </div>
      </header>

      {/* Pilihan diagnosa */}
      <main className="px-5 pb-28">
        <div className="mx-auto max-w-5xl space-y-12">
          {!loading && diagnosa.length > 0 && (
            <div className="rounded-3xl bg-[#F2FAFF] p-5 text-slate-800 shadow-xl shadow-black/30">
              <CariKeluhan
                diagnosa={diagnosa}
                mencari={mencari}
                onCari={(ids) => {
                  setDipilih(ids);
                  cariSaran(ids);
                }}
              />
            </div>
          )}

          {loading ? (
            <div className="space-y-4" aria-busy="true">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse rounded-2xl border border-white/10 bg-white/5"
                />
              ))}
            </div>
          ) : perKelompok.length === 0 ? (
            <p className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-white/60">
              Pilihan diagnosa belum tersedia. Silakan kembali lagi nanti.
            </p>
          ) : (
            perKelompok.map((k) => {
              const jumlah = k.item.filter((d) =>
                dipilih.includes(d.id_diagnosa),
              ).length;

              return (
                <section key={k.nama} aria-labelledby={`kel-${k.nama}`}>
                  <div className="flex items-end justify-between gap-4 border-b border-white/15 pb-3">
                    <div>
                      <h2
                        id={`kel-${k.nama}`}
                        className={`${FONT_JUDUL} text-4xl font-black italic uppercase leading-none md:text-5xl`}
                      >
                        {k.nama}
                      </h2>
                      <p className="mt-2 text-sm text-white/55">{k.teks}</p>
                    </div>
                    {jumlah > 0 && (
                      <span className="shrink-0 rounded-full bg-[#FFE600] px-3 py-1 text-xs font-bold text-[#050505]">
                        {jumlah} dipilih
                      </span>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2.5">
                    {k.item.map((d) => {
                      const aktif = dipilih.includes(d.id_diagnosa);
                      return (
                        <label
                          key={d.id_diagnosa}
                          className={`inline-flex cursor-pointer select-none items-center gap-2 rounded-full border px-5 py-3 text-[0.95rem] font-semibold transition focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#FFE600] ${
                            aktif
                              ? "border-[#FFE600] bg-[#FFE600] text-[#050505] shadow-[0_0_24px_rgba(0,178,255,.35)]"
                              : "border-white/20 bg-white/[0.04] text-white/80 hover:border-white/50 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={aktif}
                            onChange={() => toggle(d.id_diagnosa)}
                            className="sr-only"
                          />
                          {aktif && (
                            <Check
                              size={16}
                              strokeWidth={3}
                              aria-hidden="true"
                            />
                          )}
                          {d.nama_diagnosa}
                        </label>
                      );
                    })}
                  </div>
                </section>
              );
            })
          )}

          {error && (
            <p
              role="alert"
              className="rounded-2xl border border-red-400/30 bg-red-500/10 p-4 text-center font-semibold text-red-300"
            >
              {error}
            </p>
          )}

          <p className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm leading-relaxed text-white/65">
            <Info
              size={18}
              className="mt-0.5 shrink-0 text-[#FFE600]"
              aria-hidden="true"
            />
            Saran ini membantu memilih produk, bukan pengganti pemeriksaan
            dokter hewan. Jika anabul lemas, tidak mau makan, atau gejala tidak
            membaik, segera bawa ke dokter hewan.
          </p>
        </div>
      </main>

      {/* Bar aksi */}
      {!loading && perKelompok.length > 0 && (
        <div className="sticky bottom-4 z-30 -mt-20 mb-8 px-5">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#0b0c0f]/90 py-2.5 pl-5 pr-2.5 shadow-2xl shadow-black/60 backdrop-blur-md">
            <span
              className="text-sm font-semibold text-white/80"
              role="status"
              aria-live="polite"
            >
              {dipilih.length > 0 ? (
                <>
                  <b className="text-[#FFE600]">{dipilih.length}</b> pilihan
                  dicentang
                </>
              ) : (
                "Centang minimal satu pilihan"
              )}
            </span>
            <div className="flex gap-2">
              {dipilih.length > 0 && (
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold text-white/70 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFE600]"
                >
                  <RotateCcw size={16} aria-hidden="true" /> Ulangi
                </button>
              )}
              <button
                type="button"
                onClick={() => cariSaran(dipilih)}
                disabled={dipilih.length === 0 || mencari}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FFE600] px-6 py-2.5 text-sm font-bold text-[#050505] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFE600]"
              >
                <Sparkles size={16} aria-hidden="true" />
                {mencari ? "Mencari..." : "Lihat saran produk"}
              </button>
            </div>
          </div>
        </div>
      )}

      <PublicFooter />

      {/* Modal hasil saran */}
      {modalHasil && (
        <div
          onClick={() => setModalHasil(false)}
          className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="judul-saran"
            onClick={(e) => e.stopPropagation()}
            className="bb-fade-up flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0b0c0f] shadow-2xl"
          >
            {/* Kepala modal */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 p-6">
              <div>
                <h2
                  id="judul-saran"
                  className={`${FONT_JUDUL} text-3xl font-black italic uppercase leading-none md:text-4xl`}
                >
                  Produk yang kami sarankan
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {namaDipilih.map((n) => (
                    <span
                      key={n}
                      className="rounded-full border border-[#FFE600]/40 bg-[#FFE600]/10 px-3 py-1 text-xs font-bold text-[#FFE600]"
                    >
                      {n}
                    </span>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalHasil(false)}
                aria-label="Tutup"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-white transition hover:bg-[#FFE600] hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFE600]"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            {/* Isi modal */}
            <div className="flex-1 overflow-y-auto p-6">
              {hasil.length === 0 ? (
                <p className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-white/65">
                  Belum ada produk untuk pilihan ini. Coba pilihan lain atau
                  tanyakan langsung ke toko kami.
                </p>
              ) : (
                <>
                  <p className="mb-5 text-sm text-white/50">
                    {hasil.length} produk, diurutkan dari yang paling sesuai.
                  </p>
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {hasil.map((p, i) => {
                      const habis = p.stok <= 0;
                      const diKeranjang = jumlahDi(p.kode_produk);
                      return (
                        <div
                          key={p.kode_produk}
                          className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]"
                        >
                          <div className="relative aspect-[4/3] bg-gradient-to-br from-sky-100 to-blue-100">
                            {p.foto ? (
                              <img
                                src={`${API}/uploads/produk/${p.foto}`}
                                alt={p.nama_produk}
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="grid h-full place-items-center text-6xl">
                                🐾
                              </div>
                            )}
                            {i === 0 && Number(p.cocok) > 1 && (
                              <span className="absolute left-3 top-3 rounded-full bg-[#050505] px-3 py-1 text-xs font-bold text-[#FFE600]">
                                Paling sesuai
                              </span>
                            )}
                            {habis && (
                              <div className="absolute inset-0 grid place-items-center bg-black/60 font-bold text-white">
                                Stok habis
                              </div>
                            )}
                          </div>

                          <div className="flex flex-1 flex-col p-5">
                            <h3 className="line-clamp-2 font-bold text-white">
                              {p.nama_produk}
                            </h3>
                            <p className="mt-1 text-xl font-extrabold tabular-nums text-[#FFE600]">
                              {p.harga != null
                                ? rupiah(p.harga)
                                : "Hubungi kami"}
                            </p>
                            <p className="mt-3 rounded-xl bg-white/5 px-3 py-2 text-xs text-white/60">
                              Cocok untuk:{" "}
                              <b className="text-white">{p.alasan}</b>
                            </p>

                            <div className="mt-auto pt-4">
                              {habis || p.harga == null ? (
                                <span className="block rounded-xl bg-white/10 py-2.5 text-center text-sm font-bold text-white/45">
                                  Belum tersedia
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => tambah(p)}
                                  disabled={diKeranjang >= p.stok}
                                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFE600] py-2.5 text-sm font-bold text-[#050505] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFE600]"
                                >
                                  <ShoppingCart size={16} aria-hidden="true" />
                                  {diKeranjang > 0
                                    ? `Tambah lagi (${diKeranjang} di keranjang)`
                                    : "Masukkan ke keranjang"}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Kaki modal */}
            {totalItem > 0 && (
              <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-white/[0.03] px-6 py-4">
                <span className="text-sm font-semibold text-white/70">
                  {totalItem} barang di keranjang
                </span>
                <button
                  type="button"
                  onClick={() => setTerbuka(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#050505] transition hover:bg-[#FFE600] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFE600]"
                >
                  <ShoppingCart size={16} aria-hidden="true" /> Lihat keranjang
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
