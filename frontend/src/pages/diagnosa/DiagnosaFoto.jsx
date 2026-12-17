import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Camera,
  ImagePlus,
  Loader2,
  AlertTriangle,
  ShoppingCart,
} from "lucide-react";
import KameraModal from "./KameraModal";
import Navbar from "../../components/publik/PublicNavbar";
import PublicFooter from "../../components/publik/PublicFooter";
import { API, rupiah } from "../../lib/publik";
import { getToken, getUser } from "../../lib/auth";
import { useKeranjang } from "../../context/keranjangContext";
// Dipakai agar font Barlow Condensed ikut termuat, sama seperti halaman Layanan
import "../../components/publik/layananPublik.css";

const FONT_JUDUL = "font-['Barlow_Condensed','Arial_Narrow',sans-serif]";

// Foto HP bisa >5MB, jadi dikecilkan dulu sebelum dikirim
const kecilkan = (file, maks = 1280) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, maks / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * s);
      c.height = Math.round(img.height * s);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      c.toBlob(resolve, "image/jpeg", 0.85);
    };
    img.src = URL.createObjectURL(file);
  });

const warnaKeyakinan = {
  tinggi: "bg-emerald-400/15 text-emerald-300",
  sedang: "bg-amber-400/15 text-amber-300",
  rendah: "bg-white/10 text-white/60",
};

const JENIS = [
  {
    id: "kotoran",
    label: "Kotoran",
    judul: "Foto kotoran kucing",
    tips: "Foto dari dekat dengan cahaya terang, letakkan di alas putih atau tisu.",
  },
  {
    id: "kucing",
    label: "Kondisi kucing",
    judul: "Foto kucingmu",
    tips: "Foto bagian yang bermasalah (mata, kulit, bulu, telinga, atau mulut) dari dekat dengan cahaya terang.",
  },
];

const PANEL = "rounded-3xl border border-white/10 bg-white/[0.04] p-6";
const FOKUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFE600]";

export default function DiagnosaFoto() {
  const { tambah } = useKeranjang();
  const [blob, setBlob] = useState(null);
  const [preview, setPreview] = useState("");
  const [keluhan, setKeluhan] = useState("");
  const [jenis, setJenis] = useState("kotoran");
  const jenisAktif = JENIS.find((j) => j.id === jenis);
  const [kamera, setKamera] = useState(false);
  const inputGaleri = useRef(null);
  const inputKameraHP = useRef(null);
  const [loading, setLoading] = useState(false);
  const [hasil, setHasil] = useState(null);
  const [error, setError] = useState("");

  const user = getUser();
  const bisa = Boolean(getToken() && user?.role === "pelanggan");

  const terima = async (file) => {
    const kecil = await kecilkan(file);
    setBlob(kecil);
    setPreview(URL.createObjectURL(kecil));
    setHasil(null);
    setError("");
  };

  const pilihFoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // supaya foto yang sama bisa dipilih lagi
    if (file) await terima(file);
  };

  const bukaKamera = () => {
    if (navigator.mediaDevices?.getUserMedia) setKamera(true);
    else inputKameraHP.current?.click(); // cadangan: kamera bawaan HP
  };

  const kirim = async () => {
    if (!blob) return;
    setLoading(true);
    setError("");
    setHasil(null);
    try {
      const fd = new FormData();
      fd.append("foto", blob, "foto.jpg");
      fd.append("keluhan", keluhan);
      fd.append("jenis", jenis);
      const res = await fetch(`${API}/api/diagnosa-ai`, {
        method: "POST",
        headers: { Authorization: `Bearer ${getToken()}` },
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Gagal memproses foto");
        return;
      }
      setHasil(json.data);
    } catch {
      setError("Gagal menghubungi server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen text-white"
      style={{
        background:
          "radial-gradient(ellipse 55% 30% at 85% 0%, rgba(0,178,255,.16), transparent 70%), radial-gradient(ellipse 50% 25% at 10% 70%, rgba(255,170,90,.10), transparent 70%), linear-gradient(180deg, #050505 0%, #0b0c0f 100%)",
      }}
    >
      <Navbar />

      <main className="mx-auto max-w-3xl space-y-6 px-5 pb-24 pt-32 md:pt-36">
        <header>
          <h1
            className={`${FONT_JUDUL} text-[clamp(2.6rem,8vw,5rem)] font-black italic uppercase leading-[0.92]`}
          >
            Diagnosa lewat foto
            <br />
          </h1>
        </header>

        {!bisa ? (
          <div className={`${PANEL} p-8 text-center`}>
            <p className="font-semibold text-white/80">
              Masuk sebagai pelanggan untuk memakai fitur ini.
            </p>
            <Link
              to="/login"
              className={`mt-5 inline-block rounded-xl bg-[#FFE600] px-7 py-3 font-bold text-[#050505] shadow-[0_0_30px_rgba(0,178,255,.3)] transition hover:bg-white ${FOKUS}`}
            >
              Masuk
            </Link>
          </div>
        ) : (
          <>
            {/* Upload */}
            <div className={PANEL}>
              <div
                role="group"
                aria-label="Jenis foto"
                className="mb-4 grid grid-cols-2 gap-1.5 rounded-2xl bg-black/30 p-1.5"
              >
                {JENIS.map((j) => (
                  <button
                    key={j.id}
                    type="button"
                    aria-pressed={jenis === j.id}
                    onClick={() => setJenis(j.id)}
                    className={`rounded-xl py-3 text-sm font-bold transition ${FOKUS} ${
                      jenis === j.id
                        ? "bg-[#FFE600] text-[#050505] shadow-[0_0_20px_rgba(0,178,255,.3)]"
                        : "text-white/60 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {j.label}
                  </button>
                ))}
              </div>

              <div className="grid min-h-52 place-items-center rounded-2xl border-2 border-dashed border-[#FFE600]/50 bg-[#FFE600]/[0.04] p-6 text-center">
                {preview ? (
                  <img
                    src={preview}
                    alt="Foto yang akan didiagnosa"
                    className="max-h-72 rounded-xl object-contain"
                  />
                ) : (
                  <div>
                    <Camera
                      size={40}
                      className="mx-auto text-[#FFE600]"
                      aria-hidden="true"
                    />
                    <p className="mt-3 font-bold text-white">
                      {jenisAktif.judul}
                    </p>
                    <p className="mt-1 text-sm text-white/50">
                      Ambil foto langsung atau pilih dari galeri
                    </p>
                  </div>
                )}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-white/50">
                {jenisAktif.tips}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={bukaKamera}
                  className={`flex items-center justify-center gap-2 rounded-xl bg-white py-3 text-sm font-bold text-[#050505] transition hover:bg-[#FFE600] ${FOKUS}`}
                >
                  <Camera size={18} aria-hidden="true" />
                  {preview ? "Foto ulang" : "Buka kamera"}
                </button>
                <button
                  type="button"
                  onClick={() => inputGaleri.current?.click()}
                  className={`flex items-center justify-center gap-2 rounded-xl border border-white/25 py-3 text-sm font-bold text-white transition hover:border-[#FFE600] hover:text-[#FFE600] ${FOKUS}`}
                >
                  <ImagePlus size={18} aria-hidden="true" /> Dari galeri
                </button>
              </div>

              <input
                ref={inputGaleri}
                type="file"
                accept="image/*"
                onChange={pilihFoto}
                className="hidden"
              />
              <input
                ref={inputKameraHP}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={pilihFoto}
                className="hidden"
              />

              <textarea
                rows={2}
                maxLength={300}
                value={keluhan}
                onChange={(e) => setKeluhan(e.target.value)}
                aria-label="Keluhan lain (opsional)"
                placeholder="Keluhan lain (opsional), misal: sudah 2 hari tidak mau makan"
                className="mt-4 w-full resize-none rounded-2xl border border-white/15 bg-white/5 p-3.5 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-[#FFE600] focus:ring-4 focus:ring-[#FFE600]/20"
              />

              <button
                type="button"
                onClick={kirim}
                disabled={!blob || loading}
                className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFE600] py-3.5 font-bold text-[#050505] shadow-[0_0_30px_rgba(0,178,255,.25)] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none ${FOKUS}`}
              >
                {loading ? (
                  <>
                    <Loader2
                      size={18}
                      className="animate-spin"
                      aria-hidden="true"
                    />
                    Menganalisis...
                  </>
                ) : (
                  "Diagnosa sekarang"
                )}
              </button>

              {error && (
                <p
                  role="alert"
                  className="mt-3 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-300"
                >
                  {error}
                </p>
              )}

              <p className="mt-4 text-xs leading-relaxed text-white/40">
                Foto dikirim ke layanan AI pihak ketiga untuk dianalisis dan
                tidak disimpan di toko kami.
              </p>
            </div>

            {/* Hasil */}
            {hasil && (
              <section
                aria-label="Hasil diagnosa"
                className={`${PANEL} space-y-6`}
              >
                <p className="leading-relaxed text-white/85">
                  {hasil.ringkasan}
                </p>

                {hasil.perlu_dokter && (
                  <div
                    role="alert"
                    className="flex gap-3 rounded-2xl border border-red-400/30 bg-red-500/10 p-4 text-red-300"
                  >
                    <AlertTriangle className="shrink-0" aria-hidden="true" />
                    <p className="text-sm font-semibold">
                      Sebaiknya segera bawa kucingmu ke dokter hewan.
                    </p>
                  </div>
                )}

                {hasil.gambar_valid && (
                  <>
                    <div className="space-y-3">
                      <h2
                        className={`${FONT_JUDUL} border-b border-white/15 pb-2 text-3xl font-black italic uppercase leading-none`}
                      >
                        Kemungkinan penyebab
                      </h2>
                      {hasil.kemungkinan_penyebab?.map((k, i) => (
                        <div
                          key={i}
                          className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <b className="text-white">{k.nama}</b>
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${
                                warnaKeyakinan[k.keyakinan] ||
                                warnaKeyakinan.rendah
                              }`}
                            >
                              Keyakinan {k.keyakinan}
                            </span>
                          </div>
                          <p className="mt-2 text-sm leading-relaxed text-white/60">
                            {k.penjelasan}
                          </p>
                        </div>
                      ))}
                    </div>

                    {hasil.perawatan_di_rumah?.length > 0 && (
                      <div>
                        <h2
                          className={`${FONT_JUDUL} border-b border-white/15 pb-2 text-3xl font-black italic uppercase leading-none`}
                        >
                          Perawatan di rumah
                        </h2>
                        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-white/70 marker:text-[#FFE600]">
                          {hasil.perawatan_di_rumah.map((t, i) => (
                            <li key={i}>{t}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {hasil.tanda_bahaya?.length > 0 && (
                      <div>
                        <h2
                          className={`${FONT_JUDUL} border-b border-white/15 pb-2 text-3xl font-black italic uppercase leading-none`}
                        >
                          Waspadai jika
                        </h2>
                        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-white/70 marker:text-red-400">
                          {hasil.tanda_bahaya.map((t, i) => (
                            <li key={i}>{t}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {hasil.produk_disarankan?.length > 0 && (
                      <div>
                        <h2
                          className={`${FONT_JUDUL} border-b border-white/15 pb-2 text-3xl font-black italic uppercase leading-none`}
                        >
                          Produk yang bisa membantu
                        </h2>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                          {hasil.produk_disarankan.map((p) => (
                            <div
                              key={p.kode_produk}
                              className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3"
                            >
                              {p.foto ? (
                                <img
                                  src={`${API}/uploads/produk/${p.foto}`}
                                  alt={p.nama_produk}
                                  loading="lazy"
                                  className="h-24 w-24 shrink-0 rounded-xl object-cover"
                                />
                              ) : (
                                <div className="grid h-24 w-24 shrink-0 place-items-center rounded-xl bg-white/10 text-3xl">
                                  🐾
                                </div>
                              )}
                              <div className="flex min-w-0 flex-1 flex-col">
                                <p className="line-clamp-2 font-bold text-white">
                                  {p.nama_produk}
                                </p>
                                <p className="font-extrabold tabular-nums text-[#FFE600]">
                                  {rupiah(p.harga)}
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-white/50">
                                  {p.alasan}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => tambah(p)}
                                  className={`mt-auto inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#FFE600] px-3.5 py-1.5 text-xs font-bold text-[#050505] transition hover:bg-white ${FOKUS}`}
                                >
                                  <ShoppingCart size={14} aria-hidden="true" />
                                  Keranjang
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}

                <p className="border-t border-white/10 pt-4 text-xs leading-relaxed text-white/40">
                  Hasil ini hanya perkiraan sementara dan bukan pengganti
                  pemeriksaan dokter hewan. Jika kondisi kucing memburuk, segera
                  konsultasikan ke dokter hewan.
                </p>
              </section>
            )}
          </>
        )}
      </main>

      <PublicFooter />

      {kamera && (
        <KameraModal
          onAmbil={(blob) => {
            setKamera(false);
            terima(blob);
          }}
          onTutup={() => setKamera(false)}
          onGagal={() => {
            setKamera(false);
            inputKameraHP.current?.click();
          }}
        />
      )}
    </div>
  );
}
