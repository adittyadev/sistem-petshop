import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  Minus,
  Plus,
  QrCode,
  Search,
  Trash2,
  X,
} from "lucide-react";
import PublikLayout from "../../components/publik/PublikLayout";
import ModalQris from "../../components/ModalQris";
import { API, rupiah } from "../../lib/publik";
import { getToken } from "../../lib/auth";
import { useKeranjang } from "../../context/keranjangContext";

const METODE = [
  {
    kode: "cash",
    nama: "Cash",
    ket: "Bayar tunai saat pesanan diterima",
    ikon: Banknote,
  },
  {
    kode: "qris",
    nama: "QRIS",
    ket: "Scan QRIS lalu unggah bukti pembayaran",
    ikon: QrCode,
  },
];

function FotoProduk({ p, className }) {
  return (
    <div
      className={`shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-sky-100 to-blue-100 ${className}`}
    >
      {p.foto ? (
        <img
          src={`${API}/uploads/produk/${p.foto}`}
          alt={p.nama_produk}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="grid h-full w-full place-items-center text-2xl">🐾</div>
      )}
    </div>
  );
}

export default function PesanProduk() {
  const { kode } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // true jika dibuka dari tombol Checkout di keranjang
  const dariKeranjang = location.state?.dariKeranjang === true;
  const { items: keranjang, kosongkan } = useKeranjang();
  // snapshot isi keranjang saat halaman dibuka
  const keranjangAwal = useRef(keranjang);

  const [semua, setSemua] = useState([]);
  const [items, setItems] = useState([]); // [{ produk, jumlah }]
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [kirim, setKirim] = useState(false);
  const [metode, setMetode] = useState("cash");
  const [modalQris, setModalQris] = useState(false);
  const [bukti, setBukti] = useState(null);
  const [modalProduk, setModalProduk] = useState(false);
  const [cari, setCari] = useState("");
  const [alamat, setAlamat] = useState("");

  useEffect(() => {
    document.title = "Pesan Produk | BigBoss Petshop";
    fetch(`${API}/api/produk`)
      .then((r) => r.json())
      .then((json) => {
        const data = json.success ? json.data : [];
        setSemua(data);

        if (dariKeranjang) {
          // Dari keranjang: pakai harga & stok terbaru dari server
          const dariCart = keranjangAwal.current.flatMap((k) => {
            const p = data.find((x) => x.kode_produk === k.kode_produk);
            if (!p || p.stok <= 0 || p.harga == null) return [];
            return [{ produk: p, jumlah: Math.min(k.jumlah, p.stok) }];
          });
          setItems(dariCart);
        } else {
          // Dari tombol/link satu produk
          const awal = data.find((p) => p.kode_produk === kode);
          setItems(awal && awal.stok > 0 ? [{ produk: awal, jumlah: 1 }] : []);
        }
      })
      .catch(() => setError("Gagal memuat produk."))
      .finally(() => setLoading(false));
  }, [kode, dariKeranjang]);

  useEffect(() => {
    fetch(`${API}/api/saya/profil`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then((r) => r.json())
      .then((json) => setAlamat(json.data?.alamat || ""))
      .catch(() => {});
  }, []);

  const subtotal = items.reduce(
    (n, it) => n + (it.produk.harga ?? 0) * it.jumlah,
    0,
  );
  const total = items.length ? rupiah(subtotal) : "-";
  const totalJumlah = items.reduce((n, it) => n + it.jumlah, 0);

  const luarPadang =
    alamat.trim() !== "" &&
    !/\bpadang\b(?!\s+(panjang|pariaman|sidempuan|lawas|aro|hilir))/i.test(
      alamat,
    );

  const pilihan = useMemo(() => {
    const kata = cari.trim().toLowerCase();
    const dipakai = new Set(items.map((it) => it.produk.kode_produk));
    return semua.filter(
      (p) =>
        !dipakai.has(p.kode_produk) &&
        p.harga != null &&
        (p.nama_produk || "").toLowerCase().includes(kata),
    );
  }, [semua, items, cari]);

  const ubahJumlah = (kodeProduk, n) =>
    setItems((list) =>
      list.map((it) =>
        it.produk.kode_produk === kodeProduk
          ? {
              ...it,
              jumlah: Math.min(Math.max(1, it.jumlah + n), it.produk.stok),
            }
          : it,
      ),
    );

  const hapusItem = (kodeProduk) =>
    setItems((list) =>
      list.filter((it) => it.produk.kode_produk !== kodeProduk),
    );

  const tambahItem = (p) =>
    setItems((list) => [...list, { produk: p, jumlah: 1 }]);

  const bukaPilihProduk = () => {
    setCari("");
    setModalProduk(true);
  };

  const pilihMetode = (m) => {
    setMetode(m);
    setError("");
    if (m === "qris") setModalQris(true);
    else setBukti(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (items.length === 0) {
      setError("Pilih minimal satu produk.");
      return;
    }
    if (metode === "qris" && !bukti) {
      setError("Unggah bukti pembayaran QRIS terlebih dahulu.");
      setModalQris(true);
      return;
    }

    setKirim(true);
    try {
      const data = new FormData();
      data.append(
        "items",
        JSON.stringify(
          items.map((it) => ({
            produk_id: it.produk.kode_produk,
            jumlah: it.jumlah,
          })),
        ),
      );
      data.append("metode_pembayaran", metode === "qris" ? "QRIS" : "Cash");
      if (metode === "qris" && bukti) data.append("bukti_pembayaran", bukti);

      const res = await fetch(`${API}/api/saya/transaksi`, {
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

      // Pesanan berhasil: kosongkan keranjang jika berasal dari keranjang
      if (dariKeranjang) kosongkan();
      navigate("/akun/transaksi", { replace: true });
    } catch (err) {
      setError(err.message || "Pesanan gagal. Coba lagi.");
    } finally {
      setKirim(false);
    }
  };

  const produkAwalHabis =
    !dariKeranjang &&
    !loading &&
    items.length === 0 &&
    semua.some((p) => p.kode_produk === kode);

  return (
    <PublikLayout>
      <section
        className="relative overflow-hidden px-5 pb-24 pt-28 md:pt-32"
        style={{
          backgroundColor: "#050505",
          backgroundImage:
            "radial-gradient(60% 50% at 15% 0%, rgba(0,178,255,0.28), transparent 70%), radial-gradient(55% 45% at 90% 60%, rgba(0,102,255,0.30), transparent 70%), linear-gradient(180deg, #050505 0%, #07182e 55%, #0a2a5c 100%)",
        }}
      >
        <div className="relative mx-auto max-w-5xl">
          <Link
            to="/produk"
            className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-slate-300 hover:text-[#FFE600]"
          >
            <ArrowLeft size={16} /> Kembali ke produk
          </Link>

          <h1 className="mb-8 text-3xl font-extrabold text-white md:text-4xl">
            Pesan Produk
          </h1>

          {loading ? (
            <div className="h-64 animate-pulse rounded-3xl bg-white/10" />
          ) : semua.length === 0 ? (
            <p className="text-center text-slate-400">
              {error || "Produk belum tersedia."}
            </p>
          ) : (
            <form onSubmit={submit} className="grid gap-8 md:grid-cols-5">
              <div className="space-y-6 md:col-span-3">
                <div className="rounded-3xl bg-white p-7 shadow-md">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-bold text-slate-900">
                      Produk Dipesan
                    </h2>
                    <button
                      type="button"
                      onClick={bukaPilihProduk}
                      className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0077C8] px-4 py-1.5 text-sm font-bold text-[#0077C8] transition hover:bg-[#FFE600] hover:text-white"
                    >
                      <Plus size={16} /> Tambah produk lain
                    </button>
                  </div>

                  {produkAwalHabis && (
                    <p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-700">
                      Produk yang kamu pilih sedang habis. Pilih produk lain di
                      bawah.
                    </p>
                  )}

                  {items.length === 0 ? (
                    <p className="py-6 text-center text-sm text-slate-500">
                      Belum ada produk dipilih.
                    </p>
                  ) : (
                    <ul className="divide-y">
                      {items.map(({ produk: p, jumlah }) => (
                        <li
                          key={p.kode_produk}
                          className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"
                        >
                          <FotoProduk p={p} className="h-20 w-20" />

                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 font-bold text-slate-900">
                              {p.nama_produk}
                            </p>
                            <p className="bb-heading font-extrabold text-[#0077C8]">
                              {rupiah(p.harga)}
                            </p>
                            <p className="text-xs text-slate-500">
                              Stok tersedia: {p.stok}
                            </p>
                          </div>

                          <div className="flex flex-col items-end gap-2">
                            <div className="inline-flex items-center gap-2 rounded-full border-2 border-slate-200 px-2 py-1 text-slate-900">
                              <button
                                type="button"
                                onClick={() => ubahJumlah(p.kode_produk, -1)}
                                disabled={jumlah <= 1}
                                aria-label="Kurangi"
                                className="grid h-7 w-7 place-items-center rounded-full text-slate-900 hover:bg-slate-100 disabled:opacity-30"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="w-6 text-center text-sm font-bold text-slate-900">
                                {jumlah}
                              </span>
                              <button
                                type="button"
                                onClick={() => ubahJumlah(p.kode_produk, 1)}
                                disabled={jumlah >= p.stok}
                                aria-label="Tambah"
                                className="grid h-7 w-7 place-items-center rounded-full text-slate-900 hover:bg-slate-100 disabled:opacity-30"
                              >
                                <Plus size={14} />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => hapusItem(p.kode_produk)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-red-500"
                            >
                              <Trash2 size={13} /> Hapus
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-3xl bg-white p-7 text-slate-900 shadow-xl shadow-black/30 ring-1 ring-white/10">
                  <h2 className="mb-4 text-lg font-bold text-slate-900">
                    Metode Pembayaran
                  </h2>
                  <div className="space-y-3">
                    {METODE.map((m) => {
                      const Ikon = m.ikon;
                      const aktif = metode === m.kode;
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
                <div className="sticky top-24 rounded-3xl border-2 border-[#FFE600] bg-[#F2FAFF] p-7 text-slate-900 shadow-[0_0_40px_rgba(0,178,255,0.25)] text-slate-900 shadow-md">
                  <h2 className="mb-4 text-lg font-bold text-slate-900">
                    Ringkasan
                  </h2>

                  {items.length > 0 && (
                    <ul className="space-y-2 text-sm text-slate-600">
                      {items.map(({ produk: p, jumlah }) => (
                        <li
                          key={p.kode_produk}
                          className="flex justify-between gap-4"
                        >
                          <span className="min-w-0 flex-1 truncate">
                            {p.nama_produk} × {jumlah}
                          </span>
                          <span className="font-semibold text-slate-900">
                            {rupiah(p.harga * jumlah)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <dl className="mt-4 space-y-2 border-t pt-4 text-sm text-slate-600">
                    <div className="flex justify-between">
                      <dt>Jumlah barang</dt>
                      <dd className="font-semibold text-slate-900">
                        {totalJumlah}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Pembayaran</dt>
                      <dd className="font-semibold text-slate-900">
                        {METODE.find((m) => m.kode === metode)?.nama}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-5 flex items-center justify-between border-t pt-4">
                    <span className="font-semibold text-slate-600">Total</span>
                    <span className="bb-heading text-2xl font-extrabold text-[#0077C8]">
                      {total}
                    </span>
                  </div>

                  {luarPadang && (
                    <div className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                      <p className="font-semibold">
                        Mohon maaf, saat ini pengantaran kami masih dalam
                        jangkauan Kota Padang.
                      </p>
                      <Link
                        to="/akun/profil"
                        className="mt-1.5 inline-block font-bold text-[#0077C8] underline"
                      >
                        Ubah alamat di Profil &rarr;
                      </Link>
                    </div>
                  )}

                  {error && (
                    <p className="mt-4 text-sm font-semibold text-red-600">
                      {error}
                    </p>
                  )}

                  <button
                    disabled={kirim || items.length === 0 || luarPadang}
                    className="bb-shine mt-6 w-full rounded-full bg-[#050505] py-3.5 font-bold text-white shadow-lg transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {kirim ? "Memproses..." : "Konfirmasi Pesanan"}
                  </button>
                </div>
              </aside>
            </form>
          )}
        </div>
      </section>

      {modalProduk && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => setModalProduk(false)}
        >
          <div
            className="relative flex max-h-[85vh] w-full max-w-lg flex-col rounded-3xl bg-white p-6 text-slate-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalProduk(false)}
              aria-label="Tutup"
              className="absolute right-4 top-4 rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X size={20} />
            </button>

            <h3 className="text-lg font-bold text-slate-900">
              Tambah Produk Lain
            </h3>

            <div className="mt-4 flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2.5">
              <Search size={17} className="text-slate-400" />
              <input
                autoFocus
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Cari produk..."
                className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
            </div>

            <ul className="mt-4 flex-1 divide-y overflow-y-auto pr-1">
              {pilihan.length === 0 ? (
                <li className="py-8 text-center text-sm text-slate-500">
                  {cari
                    ? "Produk tidak ditemukan."
                    : "Semua produk sudah ada di pesanan."}
                </li>
              ) : (
                pilihan.map((p) => {
                  const habis = p.stok <= 0;
                  return (
                    <li
                      key={p.kode_produk}
                      className="flex items-center gap-3 py-3"
                    >
                      <FotoProduk p={p} className="h-14 w-14" />
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-sm font-bold text-slate-900">
                          {p.nama_produk}
                        </p>
                        <p className="bb-heading text-sm font-extrabold text-[#0077C8]">
                          {rupiah(p.harga)}
                        </p>
                        <p className="text-xs text-slate-500">
                          {habis ? "Stok habis" : `Stok: ${p.stok}`}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={habis}
                        onClick={() => tambahItem(p)}
                        className="rounded-full bg-[#050505] px-4 py-1.5 text-sm font-bold text-white transition hover:bg-[#FFE600] hover:text-black disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                      >
                        {habis ? "Habis" : "Tambah"}
                      </button>
                    </li>
                  );
                })
              )}
            </ul>

            <button
              type="button"
              onClick={() => setModalProduk(false)}
              className="mt-4 w-full rounded-full border-2 border-slate-900 py-2.5 font-bold text-slate-900 transition hover:bg-slate-900 hover:text-white"
            >
              Selesai
            </button>
          </div>
        </div>
      )}

      <ModalQris
        buka={modalQris}
        onTutup={() => setModalQris(false)}
        total={total}
        bukti={bukti}
        onBukti={setBukti}
      />
    </PublikLayout>
  );
}
