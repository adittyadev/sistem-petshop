import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Stethoscope,
  Check,
  RotateCcw,
  ShoppingCart,
  Info,
  Sparkles,
  X,
} from "lucide-react";
import Navbar from "../../components/publik/PublicNavbar";
import PublicFooter from "../../components/publik/PublicFooter";
import { useKeranjang } from "../../context/keranjangContext";
import { API, rupiah } from "../../lib/publik";

const KELOMPOK = [
  { nama: "Gejala", teks: "Keluhan atau kondisi yang terlihat pada anabul" },
  { nama: "Makanan", teks: "Kebutuhan makan sesuai usia dan kondisi" },
  { nama: "Lainnya", teks: "Perawatan, kebersihan, dan perlengkapan" },
];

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
    <div className="min-h-screen bg-[#F2FAFF] text-slate-800">
      <Navbar />

      {/* Header */}
      <section className="relative overflow-hidden bg-[#050505] px-5 pb-16 pt-32">
        <div className="pointer-events-none absolute -right-20 top-10 h-80 w-80 rounded-full bg-[#00B2FF]/25 blur-3xl" />
        <div className="relative mx-auto max-w-4xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#00B2FF] px-3.5 py-1 text-xs font-extrabold text-black">
            <Stethoscope size={14} /> Cek Kebutuhan Anabul
          </span>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight text-white md:text-5xl">
            Apa yang sedang dialami anabulmu?
          </h1>
          <p className="mt-4 max-w-2xl text-slate-300">
            Centang keluhan atau kebutuhan anabulmu, lalu kami tampilkan produk
            BigBoss Petshop yang paling sesuai.
          </p>
        </div>
      </section>

      {/* Pilihan diagnosa */}
      <section className="px-5 pb-28 pt-12">
        <div className="mx-auto max-w-4xl space-y-8">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-3xl bg-slate-200/70"
                />
              ))}
            </div>
          ) : perKelompok.length === 0 ? (
            <p className="rounded-3xl bg-white p-8 text-center text-slate-500">
              Pilihan diagnosa belum tersedia. Silakan kembali lagi nanti.
            </p>
          ) : (
            perKelompok.map((k) => (
              <div key={k.nama}>
                <h2 className="text-xl font-extrabold text-slate-900">
                  {k.nama}
                </h2>
                <p className="text-sm text-slate-500">{k.teks}</p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {k.item.map((d) => {
                    const aktif = dipilih.includes(d.id_diagnosa);
                    return (
                      <label
                        key={d.id_diagnosa}
                        className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 bg-white px-4 py-3.5 transition focus-within:ring-2 focus-within:ring-[#00B2FF]/40 ${
                          aktif
                            ? "border-[#00B2FF] shadow-md shadow-[#00B2FF]/20"
                            : "border-transparent hover:border-slate-200"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={aktif}
                          onChange={() => toggle(d.id_diagnosa)}
                          className="sr-only"
                        />
                        <span
                          className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg border-2 transition ${
                            aktif
                              ? "border-[#00B2FF] bg-[#00B2FF] text-black"
                              : "border-slate-300"
                          }`}
                        >
                          {aktif && <Check size={15} strokeWidth={3} />}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {d.nama_diagnosa}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))
          )}

          {error && (
            <p className="rounded-2xl bg-red-50 p-4 text-center font-semibold text-red-600">
              {error}
            </p>
          )}

          <p className="flex items-start gap-2 rounded-2xl bg-white p-4 text-sm text-slate-600">
            <Info size={18} className="mt-0.5 shrink-0 text-[#0077C8]" />
            Saran ini membantu memilih produk, bukan pengganti pemeriksaan
            dokter hewan. Jika anabul lemas, tidak mau makan, atau gejala tidak
            membaik, segera bawa ke dokter hewan.
          </p>
        </div>
      </section>

      {/* Bar aksi */}
      {!loading && perKelompok.length > 0 && (
        <div className="sticky bottom-4 z-30 -mt-20 mb-8 px-5">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 rounded-full border-2 border-[#00B2FF] bg-[#050505] py-2 pl-6 pr-2 shadow-xl">
            <span className="text-sm font-semibold text-white">
              {dipilih.length > 0
                ? `${dipilih.length} pilihan dicentang`
                : "Centang minimal satu pilihan"}
            </span>
            <div className="flex gap-2">
              {dipilih.length > 0 && (
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-bold text-slate-300 hover:bg-white/10"
                >
                  <RotateCcw size={16} /> Ulangi
                </button>
              )}
              <button
                type="button"
                onClick={() => cariSaran(dipilih)}
                disabled={dipilih.length === 0 || mencari}
                className="inline-flex items-center gap-2 rounded-full bg-[#00B2FF] px-6 py-2.5 text-sm font-bold text-black transition hover:bg-white disabled:opacity-40"
              >
                <Sparkles size={16} />
                {mencari ? "Mencari..." : "Lihat Saran Produk"}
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
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="judul-saran"
            onClick={(e) => e.stopPropagation()}
            className="bb-fade-up flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-[#F2FAFF] shadow-2xl"
          >
            {/* Kepala modal */}
            <div className="flex items-start justify-between gap-4 bg-[#050505] p-6">
              <div>
                <h2
                  id="judul-saran"
                  className="text-xl font-extrabold text-white md:text-2xl"
                >
                  Produk yang kami sarankan
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {namaDipilih.map((n) => (
                    <span
                      key={n}
                      className="rounded-full bg-[#00B2FF]/20 px-3 py-1 text-xs font-bold text-[#00B2FF]"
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
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-white transition hover:bg-[#00B2FF] hover:text-black"
              >
                <X size={20} />
              </button>
            </div>

            {/* Isi modal */}
            <div className="flex-1 overflow-y-auto p-6">
              {hasil.length === 0 ? (
                <p className="rounded-3xl bg-white p-8 text-center text-slate-600">
                  Belum ada produk untuk pilihan ini. Coba pilihan lain atau
                  tanyakan langsung ke toko kami.
                </p>
              ) : (
                <>
                  <p className="mb-4 text-sm text-slate-500">
                    {hasil.length} produk, diurutkan dari yang paling sesuai.
                  </p>
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {hasil.map((p, i) => {
                      const habis = p.stok <= 0;
                      const diKeranjang = jumlahDi(p.kode_produk);
                      return (
                        <div
                          key={p.kode_produk}
                          className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-md"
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
                              <span className="absolute left-3 top-3 rounded-full bg-[#050505] px-3 py-1 text-xs font-bold text-[#00B2FF]">
                                Paling sesuai
                              </span>
                            )}
                            {habis && (
                              <div className="absolute inset-0 grid place-items-center bg-black/50 font-bold text-white">
                                Stok Habis
                              </div>
                            )}
                          </div>

                          <div className="flex flex-1 flex-col p-5">
                            <h3 className="line-clamp-2 font-bold text-slate-900">
                              {p.nama_produk}
                            </h3>
                            <p className="mt-1 text-lg font-extrabold text-[#0077C8]">
                              {p.harga != null
                                ? rupiah(p.harga)
                                : "Hubungi kami"}
                            </p>
                            <p className="mt-2 rounded-xl bg-[#F2FAFF] px-3 py-2 text-xs text-slate-600">
                              Cocok untuk:{" "}
                              <b className="text-slate-900">{p.alasan}</b>
                            </p>

                            <div className="mt-auto pt-4">
                              {habis || p.harga == null ? (
                                <span className="block rounded-xl bg-slate-200 py-2.5 text-center text-sm font-bold text-slate-500">
                                  Belum tersedia
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => tambah(p)}
                                  disabled={diKeranjang >= p.stok}
                                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#050505] py-2.5 text-sm font-bold text-white transition hover:bg-[#00B2FF] hover:text-black disabled:opacity-40"
                                >
                                  <ShoppingCart size={16} />
                                  {diKeranjang > 0
                                    ? `Tambah Lagi (${diKeranjang} di keranjang)`
                                    : "+ Keranjang"}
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
              <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-white px-6 py-4">
                <span className="text-sm font-semibold text-slate-600">
                  {totalItem} barang di keranjang
                </span>
                <button
                  type="button"
                  onClick={() => setTerbuka(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#00B2FF] px-5 py-2.5 text-sm font-bold text-black transition hover:bg-[#050505] hover:text-white"
                >
                  <ShoppingCart size={16} /> Lihat Keranjang
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
