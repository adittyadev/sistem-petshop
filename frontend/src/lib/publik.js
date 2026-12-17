// Konstanta & helper yang dipakai bersama oleh semua halaman publik/pelanggan
export const API = "http://localhost:5000";

export const INFO = {
  alamat:
    "Jl. Sisingamangaraja No.53, Simpang Haru, Kec. Padang Tim., Kota Padang, Sumatera Barat",
  jam: "Setiap hari, 09.00 – 21.00 WIB",
  telepon: "0812-3456-7890",
  whatsapp: "6281234567890",
};

export const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");

export const waLink = (pesan) =>
  `https://wa.me/${INFO.whatsapp}?text=${encodeURIComponent(pesan)}`;

// Menu navbar publik. Layanan & Produk membuka halaman sendiri,
// sisanya scroll ke bagian tertentu di Beranda.
export const MENU = [
  { label: "Beranda", to: "/#beranda" },
  { label: "Layanan", to: "/layanan" },
  { label: "Produk", to: "/produk" },
  { label: "Keunggulan", to: "/#keunggulan" },
  { label: "Kontak", to: "/#kontak" },
];
