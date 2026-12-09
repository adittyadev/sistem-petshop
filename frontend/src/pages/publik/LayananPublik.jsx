import { useEffect, useMemo, useState } from "react";
import {
  Scissors,
  Sparkles,
  Droplets,
  Heart,
  Smile,
  Star,
  Search,
  ArrowRight,
} from "lucide-react";
import PublikLayout from "../../components/publik/PublikLayout";
import PageHeader from "../../components/publik/PageHeader";
import { Link } from "react-router-dom";
import { API, rupiah, waLink } from "../../lib/publik";

const IKON = [Scissors, Sparkles, Droplets, Heart, Smile, Star];

export default function LayananPublik() {
  const [layanan, setLayanan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cari, setCari] = useState("");
  const [percobaan, setPercobaan] = useState(0);

  useEffect(() => {
    document.title = "Layanan | BigBoss Petshop";
  }, []);

  useEffect(() => {
    let batal = false;

    fetch(`${API}/api/layanan`)
      .then((r) => r.json())
      .then((json) => {
        if (batal) return;
        if (!json.success) throw new Error(json.message);
        setLayanan(json.data);
        setError("");
      })
      .catch(() => {
        if (!batal) setError("Gagal memuat layanan. Coba lagi sebentar lagi.");
      })
      .finally(() => {
        if (!batal) setLoading(false);
      });

    return () => {
      batal = true;
    };
  }, [percobaan]);

  const tampil = useMemo(() => {
    const kata = cari.trim().toLowerCase();
    return layanan.filter((l) =>
      (l.nama_layanan || "").toLowerCase().includes(kata),
    );
  }, [layanan, cari]);

  const muatUlang = () => {
    setLoading(true);
    setPercobaan((n) => n + 1);
  };

  return (
    <PublikLayout>
      <PageHeader
        label="Layanan Kami"
        judul="Grooming Lengkap & Penuh Kasih"
        teks="Pilih perawatan yang sesuai untuk kucing atau anjing kesayanganmu."
      />

      <section className="px-5 pb-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-10 flex max-w-md items-center gap-2 rounded-full bg-white px-5 py-3 shadow focus-within:ring-4 focus-within:ring-[#00B2FF]/30">
            <Search size={18} className="text-slate-400" />
            <input
              type="search"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              aria-label="Cari layanan"
              placeholder="Cari layanan..."
              className="w-full bg-transparent outline-none"
            />
          </div>

          {error ? (
            <div className="text-center">
              <p className="font-semibold text-red-600">{error}</p>
              <button
                onClick={muatUlang}
                className="mt-4 rounded-full bg-[#050505] px-6 py-2.5 font-bold text-white"
              >
                Coba lagi
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-56 animate-pulse rounded-3xl bg-slate-200/70"
                  />
                ))
              ) : tampil.length === 0 ? (
                <p className="col-span-full text-center text-slate-500">
                  {layanan.length === 0
                    ? "Daftar layanan akan segera tersedia."
                    : "Layanan tidak ditemukan."}
                </p>
              ) : (
                tampil.map((l, i) => {
                  const Ikon = IKON[i % IKON.length];

                  return (
                    <div
                      key={l.id_layanan}
                      className="bb-pop group flex flex-col rounded-3xl border-2 border-transparent bg-white p-7 shadow-md transition duration-300 hover:-translate-y-2 hover:border-[#00B2FF] hover:shadow-2xl"
                      style={{ animationDelay: `${(i % 9) * 70}ms` }}
                    >
                      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#00B2FF] text-slate-900 transition duration-300 group-hover:rotate-12 group-hover:scale-110">
                        <Ikon size={26} />
                      </span>
                      <h2 className="mt-5 text-xl font-bold text-slate-900">
                        {l.nama_layanan}
                      </h2>
                      <p className="bb-heading mt-2 text-2xl font-extrabold text-[#0077C8]">
                        {l.harga != null ? rupiah(l.harga) : "Hubungi kami"}
                      </p>
                      {l.harga != null ? (
                        <Link
                          to={`/booking/${l.id_layanan}`}
                          className="mt-auto inline-flex items-center gap-2 pt-5 font-bold text-slate-900 transition-all group-hover:gap-3 group-hover:text-[#0077C8]"
                        >
                          Booking sekarang <ArrowRight size={18} />
                        </Link>
                      ) : (
                        <a
                          href={waLink(
                            `Halo BigBoss Petshop, saya ingin tanya harga layanan ${l.nama_layanan}.`,
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-auto inline-flex items-center gap-2 pt-5 font-bold text-slate-900 transition-all group-hover:gap-3 group-hover:text-[#0077C8]"
                        >
                          Tanya via WhatsApp <ArrowRight size={18} />
                        </a>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </section>
    </PublikLayout>
  );
}
