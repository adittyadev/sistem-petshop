import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import PublikLayout from "../../components/publik/PublikLayout";
import PageHeader from "../../components/publik/PageHeader";
import ProdukCard from "../../components/publik/ProdukCard";
import { API } from "../../lib/publik";

const URUTAN = [
  { nilai: "terbaru", label: "Terbaru" },
  { nilai: "termurah", label: "Harga termurah" },
  { nilai: "termahal", label: "Harga termahal" },
];

export default function ProdukPublik() {
  const [produk, setProduk] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cari, setCari] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [urut, setUrut] = useState("terbaru");
  const [percobaan, setPercobaan] = useState(0);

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

  const daftarKategori = useMemo(
    () => ["Semua", ...new Set(produk.map((p) => p.kategori).filter(Boolean))],
    [produk],
  );

  const tampil = useMemo(() => {
    const kata = cari.trim().toLowerCase();

    const hasil = produk.filter(
      (p) =>
        (kategori === "Semua" || p.kategori === kategori) &&
        ((p.nama_produk || "").toLowerCase().includes(kata) ||
          (p.kode_produk || "").toLowerCase().includes(kata)),
    );

    // "terbaru" memakai urutan dari API (created_at DESC)
    if (urut === "termurah" || urut === "termahal") {
      const arah = urut === "termurah" ? 1 : -1;
      hasil.sort((a, b) => {
        if (a.harga == null) return 1; // tanpa harga selalu di bawah
        if (b.harga == null) return -1;
        return (a.harga - b.harga) * arah;
      });
    }
    return hasil;
  }, [produk, cari, kategori, urut]);

  const muatUlang = () => {
    setLoading(true);
    setPercobaan((n) => n + 1);
  };

  return (
    <PublikLayout>
      <PageHeader
        label="Produk Kami"
        judul="Perlengkapan Terbaik untuk Hewan Kesayangan"
        teks="Dari makanan sampai aksesoris, temukan yang kamu butuhkan di sini."
      />

      <section className="px-5 pb-24">
        <div className="mx-auto max-w-7xl">
          {/* Pencarian & urutan */}
          <div className="mx-auto mb-6 flex max-w-2xl flex-col gap-3 sm:flex-row">
            <div className="flex flex-1 items-center gap-2 rounded-full bg-white px-5 py-3 shadow focus-within:ring-4 focus-within:ring-[#E91E8C]/15">
              <Search size={18} className="text-slate-400" />
              <input
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Cari nama atau kode produk..."
                className="w-full bg-transparent outline-none"
              />
            </div>
            <select
              value={urut}
              onChange={(e) => setUrut(e.target.value)}
              aria-label="Urutkan produk"
              className="rounded-full bg-white px-5 py-3 font-semibold shadow outline-none focus:ring-4 focus:ring-[#E91E8C]/15"
            >
              {URUTAN.map((u) => (
                <option key={u.nilai} value={u.nilai}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>

          {/* Kategori */}
          {daftarKategori.length > 1 && (
            <div className="mb-10 flex flex-wrap justify-center gap-3">
              {daftarKategori.map((k) => (
                <button
                  key={k}
                  onClick={() => setKategori(k)}
                  className={`rounded-full px-5 py-2 text-sm font-bold transition duration-300 ${
                    kategori === k
                      ? "scale-105 bg-[#FFE600] text-slate-900 shadow-md"
                      : "bg-white text-slate-600 shadow hover:-translate-y-0.5 hover:text-[#E91E8C]"
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
          )}

          {!loading && !error && produk.length > 0 && (
            <p className="mb-5 text-sm font-semibold text-slate-500">
              Menampilkan {tampil.length} dari {produk.length} produk
            </p>
          )}

          {error ? (
            <div className="text-center">
              <p className="font-semibold text-red-600">{error}</p>
              <button
                onClick={muatUlang}
                className="mt-4 rounded-full bg-[#E91E8C] px-6 py-2.5 font-bold text-white"
              >
                Coba lagi
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-72 animate-pulse rounded-3xl bg-slate-200/70"
                  />
                ))
              ) : tampil.length === 0 ? (
                <p className="col-span-full text-center text-slate-500">
                  {produk.length === 0
                    ? "Produk akan segera tersedia."
                    : "Produk tidak ditemukan."}
                </p>
              ) : (
                tampil.map((p, i) => (
                  <ProdukCard
                    key={p.kode_produk}
                    produk={p}
                    delay={(i % 8) * 70}
                  />
                ))
              )}
            </div>
          )}
        </div>
      </section>
    </PublikLayout>
  );
}
