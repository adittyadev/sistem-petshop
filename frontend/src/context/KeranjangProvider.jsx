import { useCallback, useEffect, useRef, useState } from "react";
import { KeranjangContext } from "./keranjangContext";
import { API } from "../lib/publik";
import KeranjangDrawer from "../components/publik/KeranjangDrawer";

const KUNCI = "keranjang";

const muat = () => {
  try {
    const data = JSON.parse(localStorage.getItem(KUNCI));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

export default function KeranjangProvider({ children }) {
  const [items, setItems] = useState(muat);
  const [terbuka, setTerbuka] = useState(false);
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  // Simpan ke browser setiap ada perubahan
  useEffect(() => {
    localStorage.setItem(KUNCI, JSON.stringify(items));
  }, [items]);

  // Sinkron antar tab
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === KUNCI) setItems(muat());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const tampilToast = useCallback((teks, ok = true) => {
    setToast({ teks, ok, id: Date.now() });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2000);
  }, []);

  // Harga dan stok terbaru dari server (saat keranjang dibuka / checkout)
  const sinkron = useCallback((daftar) => {
    setItems((prev) =>
      prev.flatMap((i) => {
        const p = daftar.find((x) => x.kode_produk === i.kode_produk);
        if (!p || p.stok <= 0 || p.harga == null) return [];
        return [
          {
            ...i,
            nama_produk: p.nama_produk,
            kategori: p.kategori,
            foto: p.foto,
            harga: p.harga,
            stok: p.stok,
            jumlah: Math.min(i.jumlah, p.stok),
          },
        ];
      }),
    );
  }, []);

  useEffect(() => {
    if (!terbuka) return;
    fetch(`${API}/api/produk`)
      .then((r) => r.json())
      .then((j) => j.data && sinkron(j.data))
      .catch(() => {});
  }, [terbuka, sinkron]);

  const tambah = (p, jumlah = 1) => {
    if (p.stok <= 0) {
      tampilToast("Stok habis", false);
      return false;
    }
    if (p.harga == null) {
      tampilToast("Harga produk belum diatur", false);
      return false;
    }

    const ada = items.find((i) => i.kode_produk === p.kode_produk);
    if ((ada ? ada.jumlah : 0) + jumlah > p.stok) {
      tampilToast(`Stok ${p.nama_produk} hanya ${p.stok}`, false);
      return false;
    }

    setItems(
      ada
        ? items.map((i) =>
            i.kode_produk === p.kode_produk
              ? { ...i, jumlah: i.jumlah + jumlah, stok: p.stok }
              : i,
          )
        : [
            ...items,
            {
              kode_produk: p.kode_produk,
              nama_produk: p.nama_produk,
              kategori: p.kategori,
              foto: p.foto,
              harga: p.harga,
              stok: p.stok,
              jumlah,
            },
          ],
    );
    tampilToast(`${p.nama_produk} masuk keranjang`);
    return true;
  };

  const ubahJumlah = (kode, jumlah) =>
    setItems((prev) =>
      prev.flatMap((i) => {
        if (i.kode_produk !== kode) return [i];
        if (jumlah < 1) return [];
        return [{ ...i, jumlah: Math.min(jumlah, i.stok) }];
      }),
    );

  const hapus = (kode) =>
    setItems((prev) => prev.filter((i) => i.kode_produk !== kode));

  const kosongkan = () => setItems([]);

  const jumlahDi = (kode) =>
    items.find((i) => i.kode_produk === kode)?.jumlah || 0;

  const totalItem = items.reduce((sum, i) => sum + i.jumlah, 0);
  const totalHarga = items.reduce((sum, i) => sum + i.harga * i.jumlah, 0);

  return (
    <KeranjangContext.Provider
      value={{
        items,
        terbuka,
        setTerbuka,
        tambah,
        ubahJumlah,
        hapus,
        kosongkan,
        sinkron,
        jumlahDi,
        totalItem,
        totalHarga,
        tampilToast,
      }}
    >
      {children}
      <KeranjangDrawer />

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[70] flex justify-center px-4">
          <div
            key={toast.id}
            className={`bb-pop rounded-full px-5 py-3 text-sm font-bold text-white shadow-2xl ${
              toast.ok ? "bg-slate-900" : "bg-red-600"
            }`}
          >
            {toast.ok ? "✓ " : "⚠ "}
            {toast.teks}
          </div>
        </div>
      )}
    </KeranjangContext.Provider>
  );
}
