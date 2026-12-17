import fs from "node:fs";

const FILES = [
  "src/pages/home/Home.jsx",
  "src/pages/home/home.css",
  "src/components/publik/PublicNavbar.jsx",
  "src/components/publik/PublicFooter.jsx",
  "src/components/publik/PublikLayout.jsx",
  "src/components/publik/PageHeader.jsx",
  "src/components/publik/ProdukCard.jsx", // <- baru
  "src/pages/publik/LayananPublik.jsx",
  "src/pages/publik/ProdukPublik.jsx",
  "src/pages/publik/BookingLayanan.jsx", // <- baru
  "src/pages/publik/PesanProduk.jsx", // <- baru
];

// Urutan penting: yang spesifik dulu, yang umum belakangan
const RULES = [
  // hover / varian khusus
  ["hover:bg-[#c9157a]", "hover:bg-[#FFE600] hover:text-black"],
  ["hover:bg-[#E91E8C]", "hover:bg-[#FFE600]"],
  ["hover:border-[#E91E8C]", "hover:border-[#FFE600]"],
  ["group-hover:text-[#E91E8C]", "group-hover:text-[#0077C8]"],
  ["hover:text-[#E91E8C]", "hover:text-[#FFE600]"],

  // dengan opacity
  ["bg-[#E91E8C]/30", "bg-[#FFE600]/30"],
  ["bg-[#E91E8C]/25", "bg-[#FFE600]/25"],
  ["bg-[#FFE600]/50", "bg-[#FFE600]/30"],
  ["bg-[#FFE600]/40", "bg-[#FFE600]/20"],
  ["bg-[#FFE600]/20", "bg-[#0066FF]/25"],
  ["border-[#E91E8C]/40", "border-[#FFE600]/50"],
  ["border-[#E91E8C]/50", "border-[#FFE600]/50"],
  ["text-[#E91E8C]/20", "text-[#FFE600]/20"],

  // gradient & bayangan
  ["from-yellow-100 to-pink-100", "from-sky-100 to-blue-100"],
  ["shadow-pink-300/50", "shadow-[#FFE600]/40"],

  // warna penuh
  ["bg-[#FFFDF0]", "bg-[#F2FAFF]"],
  ["bg-[#E91E8C]", "bg-[#050505]"],
  ["bg-[#FFE600]", "bg-[#FFE600]"],
  ["text-[#E91E8C]", "text-[#0077C8]"],
  ["text-[#FFE600]", "text-[#FFE600]"],
  ["border-[#FFE600]", "border-[#FFE600]"],
  ["ring-[#FFE600]", "ring-[#FFE600]"],
  ["from-yellow-100 to-pink-100", "from-sky-100 to-blue-100"],
  ["from-yellow-50 to-pink-50", "from-sky-50 to-blue-50"],
  ["from-yellow-50", "from-sky-50"],
  ["to-pink-50", "to-blue-50"],
  ["bg-yellow-50", "bg-sky-50"],
  ["bg-yellow-100", "bg-sky-100"],
  ["bg-pink-50", "bg-sky-50"],
  ["bg-pink-100", "bg-sky-100"],
  ["text-pink-600", "text-[#0077C8]"],
  ["text-pink-500", "text-[#0077C8]"],
  ["border-pink-200", "border-[#FFE600]/40"],
  ["focus-within:ring-[#E91E8C]/15", "focus-within:ring-[#FFE600]/30"],
  ["focus:ring-[#E91E8C]/15", "focus:ring-[#FFE600]/30"],
  ["focus:border-[#E91E8C]", "focus:border-[#FFE600]"],
  ["bg-[#E91E8C]/15", "bg-[#FFE600]/15"],

  ["focus:ring-[#E91E8C]/15", "focus:ring-[#FFE600]/30"],
  ["focus-within:ring-[#E91E8C]/15", "focus-within:ring-[#FFE600]/30"],
  ["from-yellow-100 to-pink-100", "from-sky-100 to-blue-100"],
  ["from-yellow-50 to-pink-50", "from-sky-50 to-blue-50"],
  ["bg-yellow-50", "bg-sky-50"],
  ["bg-yellow-100", "bg-sky-100"],
  ["bg-pink-50", "bg-sky-50"],
  ["bg-pink-100", "bg-sky-100"],
  ["text-pink-600", "text-[#0077C8]"],
  ["text-pink-500", "text-[#0077C8]"],

  // sisa (CSS, style inline, dll.)
  ["#E91E8C", "#0077C8"],
  ["#e91e8c", "#0077c8"],
  ["#FFE600", "#FFE600"],
  ["#ffe600", "#FFE600"],
  ["#FFB800", "#0066FF"],
  ["#FFFDF0", "#F2FAFF"],
];

for (const f of FILES) {
  if (!fs.existsSync(f)) {
    console.log("dilewati (tidak ada):", f);
    continue;
  }
  let s = fs.readFileSync(f, "utf8");
  fs.writeFileSync(f + ".bak", s);
  for (const [a, b] of RULES) s = s.split(a).join(b);
  fs.writeFileSync(f, s);
  console.log("selesai:", f);
}
