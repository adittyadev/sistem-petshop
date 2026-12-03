import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  QrCode,
  Scissors,
  Upload,
  X,
} from "lucide-react";
import PublikLayout from "../../components/publik/PublikLayout";
import { API, rupiah } from "../../lib/publik";
import { getToken } from "../../lib/auth";

const QRIS_SRC = "/qr.jpeg";

const METODE = [
  {
    kode: "cash",
    nama: "Cash",
    ket: "Bayar tunai di toko",
    ikon: Banknote,
  },
  {
    kode: "qris",
    nama: "QRIS",
    ket: "Scan QRIS lalu unggah bukti pembayaran",
    ikon: QrCode,
  },
];

const input =
  "w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-2.5 outline-none focus:border-[#00B2FF]";

export default function BookingLayanan() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [layanan, setLayanan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [kirim, setKirim] = useState(false);
  const [modalQris, setModalQris] = useState(false);
  const [bukti, setBukti] = useState(null);
  const [previewBukti, setPreviewBukti] = useState("");
  const [form, setForm] = useState({
    tanggal: "",
    metode: "cash",
  });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    document.title = "Booking Layanan | BigBoss Petshop";
    fetch(`${API}/api/layanan`)
      .then((r) => r.json())
      .then((json) => {
        const ketemu = (json.data || []).find(
          (l) => String(l.id_layanan) === id,
        );
        setLayanan(ketemu || null);
      })
      .catch(() => setError("Gagal memuat layanan."))
      .finally(() => setLoading(false));
  }, [id]);

  // Bersihkan URL preview saat berganti / unmount
  useEffect(() => {
    return () => {
      if (previewBukti) URL.revokeObjectURL(previewBukti);
    };
  }, [previewBukti]);

  const pilihMetode = (kode) => {
    setForm((f) => ({ ...f, metode: kode }));
    setError("");
    if (kode === "qris") {
      setModalQris(true);
    } else {
      setBukti(null);
      setPreviewBukti("");
    }
  };

  const pilihFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Bukti pembayaran harus berupa gambar.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Ukuran gambar maksimal 2 MB.");
      return;
    }
    setError("");
    setBukti(file);
    setPreviewBukti(URL.createObjectURL(file));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.metode === "qris" && !bukti) {
      setError("Unggah bukti pembayaran QRIS terlebih dahulu.");
      setModalQris(true);
      return;
    }

    setKirim(true);
    try {
      const data = new FormData();
      data.append("id_layanan", layanan.id_layanan);
      data.append("tanggal", form.tanggal);
      data.append(
        "metode_pembayaran",
        form.metode === "qris" ? "QRIS" : "Cash",
      );
      if (form.metode === "qris" && bukti)
        data.append("bukti_pembayaran", bukti);

      const res = await fetch(`${API}/api/saya/grooming`, {
        method: "POST",
        headers: { Authorization: `Bearer ${getToken()}` },
        body: data,
      });

      let json = {};
      try {
        json = await res.json();
      } catch {
        throw new Error(`Server error (${res.status}). Cek backend.`);
      }
      if (!res.ok || json.success === false) throw new Error(json.message);
      navigate("/akun/grooming", { replace: true });
    } catch (err) {
      setError(err.message || "Booking gagal. Coba lagi.");
    } finally {
      setKirim(false);
    }
  };

  const hariIni = new Date().toISOString().split("T")[0];
  const total = layanan?.harga != null ? rupiah(layanan.harga) : "-";

  return (
    <PublikLayout>
      <section className="px-5 pb-24 pt-28 md:pt-32">
        <div className="mx-auto max-w-5xl">
          <Link
            to="/layanan"
            className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-[#00B2FF]"
          >
            <ArrowLeft size={16} /> Kembali ke layanan
          </Link>

          <h1 className="mb-8 text-3xl font-extrabold text-slate-900 md:text-4xl">
            Booking Layanan
          </h1>

          {loading ? (
            <div className="h-64 animate-pulse rounded-3xl bg-slate-200/70" />
          ) : !layanan ? (
            <p className="text-center text-slate-500">
              {error || "Layanan tidak ditemukan."}
            </p>
          ) : (
            <form onSubmit={submit} className="grid gap-8 md:grid-cols-5">
              <div className="space-y-6 md:col-span-3">
                <div className="rounded-3xl bg-white p-7 shadow-md">
                  <h2 className="mb-4 text-lg font-bold text-slate-900">
                    Jadwal Grooming
                  </h2>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-600">
                    Tanggal
                  </label>
                  <input
                    required
                    type="date"
                    min={hariIni}
                    value={form.tanggal}
                    onChange={set("tanggal")}
                    className={input}
                  />
                </div>

                <div className="rounded-3xl bg-white p-7 shadow-md">
                  <h2 className="mb-4 text-lg font-bold text-slate-900">
                    Metode Pembayaran
                  </h2>
                  <div className="space-y-3">
                    {METODE.map((m) => {
                      const Ikon = m.ikon;
                      const aktif = form.metode === m.kode;
                      return (
                        <button
                          type="button"
                          key={m.kode}
                          onClick={() => pilihMetode(m.kode)}
                          className={`flex w-full items-center gap-4 rounded-2xl border-2 p-4 text-left transition ${
                            aktif
                              ? "border-[#0077C8] bg-sky-50"
                              : "border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <span
                            className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${
                              aktif ? "border-[#0077C8]" : "border-slate-300"
                            }`}
                          >
                            {aktif && (
                              <span className="h-2.5 w-2.5 rounded-full bg-[#050505]" />
                            )}
                          </span>
                          <Ikon size={22} className="text-[#0077C8]" />
                          <span className="flex-1 leading-tight">
                            <span className="block font-bold text-slate-900">
                              {m.nama}
                            </span>
                            <span className="block text-xs text-slate-500">
                              {m.ket}
                            </span>
                          </span>

                          {m.kode === "qris" && aktif && bukti && (
                            <span className="flex items-center gap-1 text-xs font-bold text-green-600">
                              <CheckCircle2 size={16} /> Bukti terunggah
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <aside className="md:col-span-2">
                <div className="sticky top-24 rounded-3xl border-2 border-[#00B2FF] bg-[#F2FAFF] p-7 shadow-md">
                  <h2 className="mb-4 text-lg font-bold text-slate-900">
                    Ringkasan
                  </h2>
                  <div className="flex items-center gap-3">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#00B2FF]">
                      <Scissors size={22} />
                    </span>
                    <p className="font-bold text-slate-900">
                      {layanan.nama_layanan}
                    </p>
                  </div>
                  <dl className="mt-5 space-y-2 text-sm text-slate-600">
                    <div className="flex justify-between">
                      <dt>Pembayaran</dt>
                      <dd className="font-semibold text-slate-900">
                        {METODE.find((m) => m.kode === form.metode)?.nama}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-5 flex items-center justify-between border-t pt-4">
                    <span className="font-semibold text-slate-600">Total</span>
                    <span className="bb-heading text-2xl font-extrabold text-[#0077C8]">
                      {total}
                    </span>
                  </div>

                  {error && (
                    <p className="mt-4 text-sm font-semibold text-red-600">
                      {error}
                    </p>
                  )}

                  <button
                    disabled={kirim}
                    className="bb-shine mt-6 w-full rounded-full bg-[#050505] py-3.5 font-bold text-white shadow-lg transition hover:-translate-y-0.5 disabled:opacity-60"
                  >
                    {kirim ? "Memproses..." : "Konfirmasi Booking"}
                  </button>
                </div>
              </aside>
            </form>
          )}
        </div>
      </section>

      {/* Modal QRIS */}
      {modalQris && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => setModalQris(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalQris(false)}
              aria-label="Tutup"
              className="absolute right-4 top-4 rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X size={20} />
            </button>

            <h3 className="text-lg font-bold text-slate-900">
              Pembayaran QRIS
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Scan kode di bawah, lalu unggah bukti pembayaran.
            </p>

            <div className="mt-4 rounded-2xl border-2 border-dashed border-[#00B2FF]/50 bg-[#F2FAFF] p-3">
              <img
                src={QRIS_SRC}
                alt="QRIS BigBoss Petshop"
                className="mx-auto aspect-square w-full max-w-[16rem] object-contain"
              />
            </div>

            <p className="mt-3 text-center text-sm text-slate-600">
              Total bayar{" "}
              <span className="bb-heading text-lg font-extrabold text-[#0077C8]">
                {total}
              </span>
            </p>

            <label className="mt-4 block cursor-pointer">
              <span className="mb-1.5 block text-sm font-bold text-slate-800">
                Bukti pembayaran
              </span>
              {previewBukti ? (
                <img
                  src={previewBukti}
                  alt="Bukti pembayaran"
                  className="max-h-48 w-full rounded-xl border object-contain"
                />
              ) : (
                <span className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 py-6 text-sm font-semibold text-slate-500 hover:border-[#00B2FF] hover:text-[#00B2FF]">
                  <Upload size={18} /> Pilih gambar (maks. 2 MB)
                </span>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={pilihFile}
                className="hidden"
              />
            </label>

            {previewBukti && (
              <p className="mt-1 text-center text-xs text-slate-500">
                Klik gambar untuk mengganti.
              </p>
            )}

            {error && (
              <p className="mt-3 text-sm font-semibold text-red-600">{error}</p>
            )}

            <button
              type="button"
              disabled={!bukti}
              onClick={() => setModalQris(false)}
              className="mt-5 w-full rounded-full bg-[#050505] py-3 font-bold text-white transition hover:bg-[#00B2FF] hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
            >
              Simpan Bukti
            </button>
          </div>
        </div>
      )}
    </PublikLayout>
  );
}
