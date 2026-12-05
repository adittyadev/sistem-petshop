import { API, rupiah } from "../../lib/publik";
import TombolKeranjang from "./TombolKeranjang";

export default function ProdukCard({ produk: p, delay = 0 }) {
  const habis = p.stok <= 0;

  return (
    <div
      className="bb-pop group flex flex-col overflow-hidden rounded-3xl bg-white shadow-md transition duration-300 hover:-translate-y-2 hover:shadow-2xl"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-sky-100 to-blue-100">
        {p.foto ? (
          <img
            src={`${API}/uploads/produk/${p.foto}`}
            alt={p.nama_produk}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="grid h-full w-full place-items-center text-6xl">
            🐾
          </div>
        )}

        {p.kategori && (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[#0077C8] shadow">
            {p.kategori}
          </span>
        )}

        {habis && (
          <div className="absolute inset-0 grid place-items-center bg-black/50 font-bold text-white">
            Stok Habis
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 font-bold text-slate-900">
          {p.nama_produk}
        </h3>
        <p className="bb-heading mt-1 text-lg font-extrabold text-[#0077C8]">
          {p.harga != null ? rupiah(p.harga) : "Hubungi kami"}
        </p>
        {!habis && (
          <p className="text-xs text-slate-500">Stok tersedia: {p.stok}</p>
        )}

        <div className="mt-auto">
          {habis ? (
            <span className="mt-4 block rounded-xl bg-slate-200 py-2.5 text-center text-sm font-bold text-slate-500">
              Belum tersedia
            </span>
          ) : (
            <TombolKeranjang produk={p} />
          )}
        </div>
      </div>
    </div>
  );
}
