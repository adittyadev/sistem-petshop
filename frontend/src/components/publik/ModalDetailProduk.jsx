import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  ShoppingBag,
  Star,
  X,
  MessageSquare,
  Send,
  Package,
} from "lucide-react";
import { API, rupiah } from "../../lib/publik";
import { getToken, getUser } from "../../lib/auth";
import { useKeranjang } from "../../context/keranjangContext";
import { terbangKeKeranjang } from "../../lib/animasiKeranjang";

const tanggalUlasan = (t) =>
  t
    ? new Date(t).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

export default function ModalDetailProduk({ produk, onTutup }) {
  const navigate = useNavigate();
  const { tambah, jumlahDi } = useKeranjang();
  const [imgError, setImgError] = useState(false);
  const fotoRef = useRef(null);
  const [ulasan, setUlasan] = useState([]);
  const [loadingUlasan, setLoadingUlasan] = useState(true);
  const [ratingBaru, setRatingBaru] = useState(5);
  const [komentarBaru, setKomentarBaru] = useState("");
  const [kirim, setKirim] = useState(false);
  const [pesanUlasan, setPesanUlasan] = useState(null);

  const user = getUser();
  const token = getToken();
  const bisaUlas = Boolean(token && user?.role === "pelanggan");

  useEffect(() => {
    if (!produk) return;
    let batal = false;

    fetch(`${API}/api/ulasan/${produk.kode_produk}`)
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
  }, [produk]);

  useEffect(() => {
    if (!produk) return;
    const onKey = (e) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", onKey);
    const lama = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = lama;
    };
  }, [produk, onTutup]);

  const rataRating = useMemo(() => {
    if (ulasan.length === 0) return 0;
    const total = ulasan.reduce((s, u) => s + Number(u.rating || 0), 0);
    return Number((total / ulasan.length).toFixed(1));
  }, [ulasan]);

  if (!produk) return null;

  const habis = produk.stok <= 0;
  const diKeranjang = jumlahDi(produk.kode_produk);
  const penuh = diKeranjang >= produk.stok;

  const handleTambahKeranjang = () => {
    if (tambah(produk)) {
      terbangKeKeranjang(produk.kode_produk, fotoRef.current);
      onTutup();
    }
  };

  const handleCheckout = () => {
    const kode = produk.kode_produk;
    onTutup();
    navigate(`/pesan/${kode}`);
  };

  const kirimKomentar = async (e) => {
    e.preventDefault();
    const teks = komentarBaru.trim();
    if (!teks || !bisaUlas) return;

    setKirim(true);
    setPesanUlasan(null);

    try {
      const res = await fetch(`${API}/api/ulasan/${produk.kode_produk}`, {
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

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/65 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onTutup}
    >
      {/* Kotak modal: di HP muncul dari bawah (bottom sheet), di layar besar di tengah */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Detail ${produk.nama_produk}`}
        onClick={(e) => e.stopPropagation()}
        className="bb-pop relative w-full max-w-4xl overflow-hidden rounded-t-[2rem] bg-white shadow-2xl sm:rounded-[2rem]"
      >
        {/* Tombol tutup (tetap terlihat walau konten di-scroll) */}
        <button
          type="button"
          onClick={onTutup}
          aria-label="Tutup modal produk"
          className="absolute right-4 top-4 z-20 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-slate-700 shadow-md transition hover:bg-[#050505] hover:text-white"
        >
          <X size={20} />
        </button>

        {/* Garis pegangan khas bottom sheet (HP saja) */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-2.5 z-20 h-1.5 w-12 -translate-x-1/2 rounded-full bg-white/80 shadow sm:hidden"
        />

        {/* Area yang bisa di-scroll */}
        <div className="flex max-h-[92dvh] flex-col overflow-y-auto overscroll-contain sm:max-h-[88vh] md:max-h-[82vh] md:min-h-[480px] md:flex-row md:overflow-hidden">
          {/* ===== Foto produk ===== */}
          <div className="relative aspect-[4/3] shrink-0 bg-gradient-to-br from-sky-100 to-blue-100 sm:aspect-[16/10] md:aspect-auto md:w-[42%]">
            {produk.foto && !imgError ? (
              <img
                ref={fotoRef}
                src={`${API}/uploads/produk/${produk.foto}`}
                alt={produk.nama_produk}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover md:absolute md:inset-0"
              />
            ) : (
              <div
                ref={fotoRef}
                className="grid h-full w-full place-items-center text-7xl md:absolute md:inset-0"
              >
                🐾
              </div>
            )}

            {produk.kategori && (
              <span className="absolute bottom-4 left-4 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-bold text-[#0077C8] shadow md:bottom-auto md:top-5">
                {produk.kategori}
              </span>
            )}

            {habis && (
              <div className="absolute inset-0 grid place-items-center bg-black/45 text-lg font-bold text-white">
                Stok Habis
              </div>
            )}
          </div>

          {/* ===== Kolom detail ===== */}
          <div className="flex flex-1 flex-col md:min-h-0 md:overflow-y-auto md:overscroll-contain">
            <div className="flex-1 px-5 pb-6 pt-6 sm:px-8 sm:pt-8">
              {/* Judul & harga */}
              <h3 className="bb-heading pr-12 text-2xl font-extrabold leading-snug text-slate-900 sm:text-[1.7rem]">
                {produk.nama_produk}
              </h3>

              <p className="bb-heading mt-3 text-3xl font-extrabold text-[#0077C8]">
                {produk.harga != null ? rupiah(produk.harga) : "Hubungi kami"}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                    habis
                      ? "bg-red-50 text-red-600"
                      : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  <Package size={14} />
                  {habis ? "Stok habis" : `Stok tersedia: ${produk.stok}`}
                </span>

                {/* Ringkasan rating */}
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={17}
                        fill={
                          i < Math.round(rataRating) ? "currentColor" : "none"
                        }
                      />
                    ))}
                  </div>
                  {ulasan.length > 0 ? (
                    <span className="text-sm text-slate-500">
                      <b className="text-slate-800">{rataRating.toFixed(1)}</b>{" "}
                      ({ulasan.length} ulasan)
                    </span>
                  ) : (
                    <span className="text-sm text-slate-500">
                      Belum ada rating
                    </span>
                  )}
                </div>
              </div>

              {/* ===== Komentar pelanggan ===== */}
              <div className="mt-7 border-t border-slate-100 pt-6">
                <h4 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <MessageSquare size={18} className="text-[#0077C8]" />
                  Komentar Pelanggan
                </h4>

                <div className="mt-4 space-y-3">
                  {loadingUlasan ? (
                    <p className="py-4 text-sm text-slate-400">
                      Memuat ulasan...
                    </p>
                  ) : ulasan.length === 0 ? (
                    <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
                      Belum ada komentar untuk produk ini.
                    </p>
                  ) : (
                    ulasan.map((u) => (
                      <div key={u.id} className="rounded-2xl bg-[#F2FAFF] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-slate-900">
                            {u.namapelanggan || "Pelanggan"}
                          </span>
                          <div className="flex items-center gap-0.5 text-amber-400">
                            {Array.from({ length: 5 }).map((_, k) => (
                              <Star
                                key={k}
                                size={13}
                                fill={k < u.rating ? "currentColor" : "none"}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                          {u.komentar}
                        </p>
                        <p className="mt-2 text-xs text-slate-400">
                          {tanggalUlasan(u.created_at)}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                {/* Form ulasan */}
                {bisaUlas ? (
                  <form
                    onSubmit={kirimKomentar}
                    className="mt-5 rounded-2xl border border-slate-200 p-4"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-600">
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
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-base outline-none transition focus:border-[#00B2FF] focus:ring-2 focus:ring-[#00B2FF]/20 sm:text-sm"
                      />
                      <button
                        type="submit"
                        disabled={kirim || !komentarBaru.trim()}
                        aria-label="Kirim komentar"
                        className="grid w-12 shrink-0 place-items-center rounded-xl bg-slate-900 text-white transition hover:bg-[#00B2FF] hover:text-black disabled:opacity-40"
                      >
                        <Send size={16} />
                      </button>
                    </div>

                    {pesanUlasan && (
                      <p
                        className={`mt-2 text-sm font-semibold ${
                          pesanUlasan.ok ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {pesanUlasan.teks}
                      </p>
                    )}
                  </form>
                ) : (
                  <p className="mt-5 text-sm text-slate-500">
                    Ingin memberi ulasan?{" "}
                    <Link
                      to="/login"
                      onClick={onTutup}
                      className="font-bold text-[#0077C8] hover:underline"
                    >
                      Masuk sebagai pelanggan
                    </Link>
                  </p>
                )}
              </div>
            </div>

            {/* ===== Tombol aksi (menempel di bawah saat scroll) ===== */}
            <div className="sticky bottom-0 z-10 border-t border-slate-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-8 sm:py-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleTambahKeranjang}
                  disabled={habis || penuh}
                  className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#050505] bg-white py-3.5 text-sm font-bold text-[#050505] transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ShoppingCart size={18} />
                  {penuh ? "Maksimal stok" : "Tambah ke Keranjang"}
                </button>

                <button
                  type="button"
                  onClick={handleCheckout}
                  disabled={habis}
                  className="bb-shine flex items-center justify-center gap-2 rounded-2xl bg-[#00B2FF] py-3.5 text-sm font-bold text-black shadow-md shadow-[#00B2FF]/30 transition hover:bg-[#050505] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ShoppingBag size={18} />
                  Checkout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
