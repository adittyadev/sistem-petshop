import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { KeranjangContext } from "./keranjangContext";
import { API } from "../lib/publik";
import KeranjangDrawer from "../components/publik/KeranjangDrawer";
import { getToken, getUser } from "../lib/auth";

const KUNCI_TUNDA = "keranjang_tunda";

// Pemilik keranjang = akun yang sedang login (null jika belum login)
const idPemilik = () => {
  const u = getUser();
  return u ? String(u.id ?? u.id_user ?? u.username ?? u.email) : null;
};

const kunciKeranjang = (id) => `keranjang_${id}`;

const muat = (id) => {
  if (!id) return [];
  try {
    const data = JSON.parse(localStorage.getItem(kunciKeranjang(id)));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

export default function KeranjangProvider({ children }) {
  const pemilikRef = useRef(idPemilik());
  const [pemilik, setPemilik] = useState(pemilikRef.current);
  const [items, setItems] = useState(() => muat(pemilikRef.current));
  const [terbuka, setTerbuka] = useState(false);
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Simpan ke browser, hanya jika ada akun yang login
  useEffect(() => {
    if (!pemilik) return;
    localStorage.setItem(kunciKeranjang(pemilik), JSON.stringify(items));
  }, [items, pemilik]);

  // Sinkron antar tab
  useEffect(() => {
    const onStorage = (e) => {
      const id = pemilikRef.current;
      if (id && e.key === kunciKeranjang(id)) setItems(muat(id));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const tampilToast = useCallback((teks, ok = true) => {
    setToast({ teks, ok, id: Date.now() });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2000);
  }, []);

  // Dipanggil saat login/logout: kosongkan atau muat keranjang milik akun
  const sinkronUser = useCallback(() => {
    const id = idPemilik();
    if (pemilikRef.current === id) return;
    pemilikRef.current = id;
    setPemilik(id);
    setItems(muat(id));
    if (!id) setTerbuka(false);
  }, []);

  // 1) Setiap pindah halaman (mis. setelah login), samakan keranjang dengan akun
  useEffect(() => {
    sinkronUser();
  }, [location.pathname, sinkronUser]);

  // 2) Setelah login: masukkan produk yang tadi ditunda
  //    (harus di BAWAH effect sinkronUser agar keranjang akun dimuat dulu)
  useEffect(() => {
    const mentah = sessionStorage.getItem(KUNCI_TUNDA);
    const user = getUser();
    if (!mentah || !getToken() || !user) return;

    sessionStorage.removeItem(KUNCI_TUNDA);
    if (user.role !== "pelanggan") return;

    try {
      const { produk: p, jumlah } = JSON.parse(mentah);
      setItems((prev) => {
        const ada = prev.find((i) => i.kode_produk === p.kode_produk);
        const baru = Math.min((ada ? ada.jumlah : 0) + jumlah, p.stok);
        return ada
          ? prev.map((i) =>
              i.kode_produk === p.kode_produk
                ? { ...i, jumlah: baru, stok: p.stok }
                : i,
            )
          : [
              ...prev,
              {
                kode_produk: p.kode_produk,
                nama_produk: p.nama_produk,
                kategori: p.kategori,
                foto: p.foto,
                harga: p.harga,
                stok: p.stok,
                jumlah: baru,
              },
            ];
      });
      tampilToast(`${p.nama_produk} masuk keranjang`);
    } catch {
      /* data tunda rusak, abaikan */
    }
  }, [location.pathname, tampilToast]);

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
    if (!getToken() || !getUser()) {
      sessionStorage.setItem(
        KUNCI_TUNDA,
        JSON.stringify({ produk: p, jumlah }),
      );

      Swal.fire({
        icon: "info",
        title: "Silakan login terlebih dahulu",
        text: "Kamu perlu masuk untuk menambahkan produk ke keranjang.",
        showCancelButton: true,
        confirmButtonText: "Login",
        cancelButtonText: "Batal",
        confirmButtonColor: "#FFE600",
        cancelButtonColor: "#64748b",
        customClass: { container: "!z-[100]" },
      }).then((r) => {
        if (r.isConfirmed) {
          navigate("/login", {
            state: { dari: location.pathname + location.search },
          });
        } else {
          sessionStorage.removeItem(KUNCI_TUNDA);
        }
      });
      return false;
    }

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
        sinkronUser,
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
