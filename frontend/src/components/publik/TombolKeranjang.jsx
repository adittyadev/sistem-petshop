import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import { useKeranjang } from "../../context/keranjangContext";

export default function TombolKeranjang({ produk }) {
  const { tambah, jumlahDi } = useKeranjang();
  const [baru, setBaru] = useState(false);

  const diKeranjang = jumlahDi(produk.kode_produk);
  const penuh = diKeranjang >= produk.stok;

  const klik = () => {
    if (tambah(produk)) {
      setBaru(true);
      setTimeout(() => setBaru(false), 1200);
    }
  };

  return (
    <button
      onClick={klik}
      disabled={penuh}
      className={`bb-shine mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition ${
        penuh
          ? "cursor-not-allowed bg-slate-200 text-slate-500"
          : baru
            ? "bg-green-500 text-white"
            : "bg-[#050505] text-white hover:bg-[#00B2FF] hover:text-black"
      }`}
    >
      <ShoppingCart size={16} />
      {penuh
        ? "Maksimal stok"
        : baru
          ? "Masuk keranjang"
          : diKeranjang > 0
            ? `Tambah lagi (${diKeranjang})`
            : "Tambah ke Keranjang"}
    </button>
  );
}
