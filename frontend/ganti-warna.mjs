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
  ["hover:bg-[#c9157a]", "hover:bg-[#00B2FF] hover:text-black"],
  ["hover:bg-[#E91E8C]", "hover:bg-[#00B2FF]"],
  ["hover:border-[#E91E8C]", "hover:border-[#00B2FF]"],
  ["group-hover:text-[#E91E8C]", "group-hover:text-[#0077C8]"],
  ["hover:text-[#E91E8C]", "hover:text-[#00B2FF]"],

  // dengan opacity
  ["bg-[#E91E8C]/30", "bg-[#00B2FF]/30"],
  ["bg-[#E91E8C]/25", "bg-[#00B2FF]/25"],
  ["bg-[#FFE600]/50", "bg-[#00B2FF]/30"],
  ["bg-[#FFE600]/40", "bg-[#00B2FF]/20"],
  ["bg-[#FFE600]/20", "bg-[#0066FF]/25"],
  ["border-[#E91E8C]/40", "border-[#00B2FF]/50"],
  ["border-[#E91E8C]/50", "border-[#00B2FF]/50"],
  ["text-[#E91E8C]/20", "text-[#00B2FF]/20"],

  // gradient & bayangan
  ["from-yellow-100 to-pink-100", "from-sky-100 to-blue-100"],
  ["shadow-pink-300/50", "shadow-[#00B2FF]/40"],

  // warna penuh
  ["bg-[#FFFDF0]", "bg-[#F2FAFF]"],
  ["bg-[#E91E8C]", "bg-[#050505]"],
  ["bg-[#FFE600]", "bg-[#00B2FF]"],
  ["text-[#E91E8C]", "text-[#0077C8]"],
  ["text-[#FFE600]", "text-[#00B2FF]"],
  ["border-[#FFE600]", "border-[#00B2FF]"],
  ["ring-[#FFE600]", "ring-[#00B2FF]"],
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
  ["border-pink-200", "border-[#00B2FF]/40"],
  ["focus-within:ring-[#E91E8C]/15", "focus-within:ring-[#00B2FF]/30"],
  ["focus:ring-[#E91E8C]/15", "focus:ring-[#00B2FF]/30"],
  ["focus:border-[#E91E8C]", "focus:border-[#00B2FF]"],
  ["bg-[#E91E8C]/15", "bg-[#00B2FF]/15"],

  ["focus:ring-[#E91E8C]/15", "focus:ring-[#00B2FF]/30"],
  ["focus-within:ring-[#E91E8C]/15", "focus-within:ring-[#00B2FF]/30"],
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
  ["#FFE600", "#00B2FF"],
  ["#ffe600", "#00b2ff"],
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
