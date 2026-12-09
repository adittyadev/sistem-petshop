import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingCart, X, Minus, Plus, Trash2 } from "lucide-react";
import { useKeranjang } from "../../context/keranjangContext";
import { API, rupiah } from "../../lib/publik";
import { getToken, getUser } from "../../lib/auth";

export default function KeranjangDrawer() {
  const navigate = useNavigate();
  const {
    items,
    terbuka,
    setTerbuka,
    ubahJumlah,
    hapus,
    totalItem,
    totalHarga,
    tampilToast,
  } = useKeranjang();

  // Esc menutup, halaman di belakang tidak ikut scroll
  useEffect(() => {
    if (!terbuka) return;
    const onKey = (e) => e.key === "Escape" && setTerbuka(false);
    window.addEventListener("keydown", onKey);
    const lama = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = lama;
    };
  }, [terbuka, setTerbuka]);

  const checkout = () => {
    const user = getUser();

    if (!getToken() || !user) {
      setTerbuka(false);
      navigate("/login");
      return;
    }
    if (user.role !== "pelanggan") {
      tampilToast("Checkout hanya untuk akun pelanggan", false);
      return;
    }
    setTerbuka(false);
    navigate("/pesan", { state: { dariKeranjang: true } });
  };

  const belanja = () => {
    setTerbuka(false);
    navigate("/produk");
  };

  return (
    <div
      className={`fixed inset-0 z-[60] ${terbuka ? "" : "pointer-events-none"}`}
      aria-hidden={!terbuka}
    >
      {/* Latar gelap */}
      <div
        onClick={() => setTerbuka(false)}
        className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${
          terbuka ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Panel */}
      <aside
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ${
          terbuka ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <ShoppingCart size={20} /> Keranjang
            {totalItem > 0 && (
              <span className="rounded-full bg-[#00B2FF] px-2 py-0.5 text-xs font-extrabold text-black">
                {totalItem}
              </span>
            )}
          </h2>
          <button
            onClick={() => setTerbuka(false)}
            aria-label="Tutup keranjang"
            className="grid h-9 w-9 place-items-center rounded-full hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="grid flex-1 place-items-center px-6 text-center">
            <div>
              <p className="text-6xl">🛒</p>
              <p className="mt-4 font-bold text-slate-800">
                Keranjangmu masih kosong
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Yuk pilih perlengkapan untuk anabul kesayanganmu.
              </p>
              <button
                onClick={belanja}
                className="mt-5 rounded-full bg-[#050505] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#00B2FF] hover:text-black"
              >
                Belanja Sekarang
              </button>
            </div>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              {items.map((i) => (
                <li
                  key={i.kode_produk}
                  className="flex gap-3 rounded-2xl border border-slate-100 p-3"
                >
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-sky-100 to-blue-100">
                    {i.foto ? (
                      <img
                        src={`${API}/uploads/produk/${i.foto}`}
                        alt={i.nama_produk}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-2xl">
                        🐾
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-bold text-slate-900">
                      {i.nama_produk}
                    </p>
                    <p className="text-sm font-extrabold text-[#0077C8]">
                      {rupiah(i.harga)}
                    </p>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-full border">
                        <button
                          onClick={() =>
                            ubahJumlah(i.kode_produk, i.jumlah - 1)
                          }
                          aria-label="Kurangi"
                          className="grid h-8 w-8 place-items-center rounded-full hover:bg-slate-100"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-8 text-center text-sm font-bold">
                          {i.jumlah}
                        </span>
                        <button
                          onClick={() =>
                            ubahJumlah(i.kode_produk, i.jumlah + 1)
                          }
                          disabled={i.jumlah >= i.stok}
                          aria-label="Tambah"
                          className="grid h-8 w-8 place-items-center rounded-full hover:bg-slate-100 disabled:opacity-30"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <button
                        onClick={() => hapus(i.kode_produk)}
                        aria-label="Hapus dari keranjang"
                        className="text-slate-400 hover:text-red-500"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>

                    {i.jumlah >= i.stok && (
                      <p className="mt-1 text-xs text-slate-400">
                        Maksimal stok ({i.stok})
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t px-5 py-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Total</span>
                <span className="bb-heading text-xl font-extrabold text-slate-900">
                  {rupiah(totalHarga)}
                </span>
              </div>

              <button
                onClick={checkout}
                className="bb-shine mt-4 w-full rounded-xl bg-[#00B2FF] py-3.5 font-extrabold text-black transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#00B2FF]/40"
              >
                Checkout
              </button>

              {!getToken() && (
                <p className="mt-2 text-center text-xs text-slate-500">
                  Kamu perlu masuk dulu untuk checkout.
                </p>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
