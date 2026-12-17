import { useState } from "react";
import { Search, TriangleAlert } from "lucide-react";

// Kata yang dianggap satu arti. Sesuaikan dengan nama diagnosa di database.
const SINONIM = [
  ["gatal", "garuk", "kutu", "pinjal"],
  ["jamur", "jamuran", "pitak", "koreng", "korengan"],
  ["rontok", "botak", "bulu"],
  ["diare", "mencret", "bab cair", "berak cair"],
  ["sembelit", "susah bab", "tidak bisa bab"],
  ["muntah"],
  ["flu", "pilek", "bersin", "ingus", "batuk"],
  ["mata", "belekan"],
  ["telinga", "kuping"],
  ["cacing", "cacingan"],
  [
    "nafsu makan",
    "tidak mau makan",
    "ga mau makan",
    "gak mau makan",
    "susah makan",
  ],
  ["kurus", "berat badan", "gemukin"],
  ["kitten", "anak kucing", "bayi kucing"],
  ["bau", "pasir", "pipis", "kencing"],
  ["mandi", "kotor", "shampo", "sampo"],
];

// Kata yang terlalu umum untuk dicocokkan
const UMUM = [
  "kucing",
  "anabul",
  "makan",
  "makanan",
  "perawatan",
  "untuk",
  "dan",
  "yang",
  "tidak",
  "menurun",
  "badan",
  "berat",
  "anak",
];

const DARURAT = [
  "kejang",
  "sesak",
  "darah",
  "pingsan",
  "keracunan",
  "racun",
  "tidak bisa pipis",
  "tidak bisa kencing",
  "susah pipis",
  "susah kencing",
  "lemas",
  "tertabrak",
  "jatuh",
];

// Kata pendek (bab, flu) harus utuh, kata panjang boleh berimbuhan (digaruk)
const ada = (teks, kata) =>
  kata.length <= 3
    ? new RegExp(`\\b${kata}\\b`).test(teks)
    : teks.includes(kata);

const rapikan = (teks) =>
  teks
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\b(gak|ga|nggak|enggak|ngga|tak)\b/g, "tidak")
    .replace(/\s+/g, " ")
    .trim();

function cariCocok(input, diagnosa) {
  const teks = rapikan(input);

  return diagnosa
    .filter((d) => {
      const nama = rapikan(d.nama_diagnosa);

      const samaKata = nama
        .split(" ")
        .some((k) => k.length >= 3 && !UMUM.includes(k) && ada(teks, k));

      const samaArti = SINONIM.some((grup) => {
        const kata = grup.map(rapikan);
        return kata.some((k) => ada(teks, k)) && kata.some((k) => ada(nama, k));
      });

      return samaKata || samaArti;
    })
    .map((d) => d.id_diagnosa);
}

export default function CariKeluhan({ diagnosa, mencari, onCari }) {
  const [teks, setTeks] = useState("");
  const [kosong, setKosong] = useState(false);

  const darurat = DARURAT.some((k) => ada(rapikan(teks), rapikan(k)));

  const handleSubmit = (e) => {
    e.preventDefault();
    const ids = cariCocok(teks, diagnosa);
    setKosong(ids.length === 0);
    if (ids.length) onCari(ids);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl bg-white p-6 shadow-md"
    >
      <label
        htmlFor="keluhan"
        className="block text-xl font-extrabold text-slate-900"
      >
        Ceritakan kondisi kucingmu
      </label>
      <textarea
        id="keluhan"
        rows={3}
        maxLength={300}
        value={teks}
        onChange={(e) => {
          setTeks(e.target.value);
          setKosong(false);
        }}
        placeholder="Contoh: kucing saya sering garuk-garuk dan bulunya rontok"
        className="mt-3 w-full rounded-2xl border-2 border-slate-200 p-4 focus:border-[#FFE600] focus:outline-none"
      />

      {darurat && (
        <p className="mt-2 flex items-start gap-2 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700">
          <TriangleAlert size={18} className="mt-0.5 shrink-0" />
          Kondisi ini bisa gawat darurat. Segera bawa kucingmu ke dokter hewan,
          jangan hanya mengandalkan produk.
        </p>
      )}

      {kosong && (
        <p className="mt-2 text-sm text-slate-600">
          Belum ada yang cocok. Coba pakai kata lain atau centang pilihan di
          bawah.
        </p>
      )}

      <button
        type="submit"
        disabled={!teks.trim() || mencari}
        className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#FFE600] px-6 py-2.5 text-sm font-bold text-black transition hover:bg-[#050505] hover:text-white disabled:opacity-40"
      >
        <Search size={16} />
        {mencari ? "Mencari..." : "Cari Saran Produk"}
      </button>
    </form>
  );
}
