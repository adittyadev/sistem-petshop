import { useEffect, useState } from "react";

const API = "http://localhost:5000";
const BATAS_MENIPIS = 10; // stok <= batas ini dianggap menipis

const hariIni = () => new Date().toLocaleDateString("sv-SE");
const awalBulan = () => hariIni().slice(0, 8) + "01";
const angka = (n) => Number(n || 0).toLocaleString("id-ID");
const tanggalID = (t) =>
  t ? new Date(t + "T00:00:00").toLocaleDateString("id-ID") : "-";

const statusStok = (stok) => {
  if (stok <= 0) return { label: "Habis", warna: "bg-red-100 text-red-800" };
  if (stok <= BATAS_MENIPIS)
    return { label: "Menipis", warna: "bg-yellow-100 text-yellow-800" };
  return { label: "Aman", warna: "bg-green-100 text-green-800" };
};

export default function LaporanStok() {
  const [dari, setDari] = useState(awalBulan());
  const [sampai, setSampai] = useState(hariIni());
  const [periode, setPeriode] = useState({ dari: "", sampai: "" });
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [kataCari, setKataCari] = useState("");
  const [kategori, setKategori] = useState("semua");

  const muat = () =>
    fetch(`${API}/api/laporan/stok?dari=${dari}&sampai=${sampai}`)
      .then((res) => res.json())
      .then((json) => {
        if (!json.success) {
          setRows([]);
          return setError(json.message);
        }
        setError("");
        setRows(json.data.rows);
        setPeriode({ dari: json.data.dari, sampai: json.data.sampai });
      })
      .catch(() => setError("Gagal menghubungi server"))
      .finally(() => setLoading(false));

  useEffect(() => {
    muat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tampilkan = (e) => {
    e.preventDefault();
    setLoading(true);
    muat();
  };

  const daftarKategori = [
    ...new Set(rows.map((r) => r.kategori).filter(Boolean)),
  ];

  const tampil = rows.filter((r) => {
    const kata = kataCari.toLowerCase();
    const cocokKata =
      (r.nama_produk || "").toLowerCase().includes(kata) ||
      (r.kode_produk || "").toLowerCase().includes(kata);
    const cocokKategori = kategori === "semua" || r.kategori === kategori;
    return cocokKata && cocokKategori;
  });

  const jumlah = (field) => tampil.reduce((s, r) => s + (r[field] || 0), 0);

  const unduhCsv = () => {
    const kepala = [
      "Kode",
      "Produk",
      "Kategori",
      "Stok Awal",
      "Masuk",
      "Keluar",
      "Expired",
      "Stok Akhir",
    ];
    const isi = tampil.map((r) => [
      r.kode_produk,
      `"${(r.nama_produk || "").replaceAll('"', '""')}"`,
      `"${r.kategori || ""}"`,
      r.stok_awal,
      r.masuk,
      r.keluar,
      r.expired,
      r.stok_akhir,
    ]);
    const csv = [kepala, ...isi].map((b) => b.join(";")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `laporan-stok-${periode.dari}-sd-${periode.sampai}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const input =
    "border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400";

  const ringkasan = [
    { label: "Jumlah Produk", nilai: angka(tampil.length) },
    { label: "Stok Masuk", nilai: angka(jumlah("masuk")) },
    { label: "Stok Keluar (Terjual)", nilai: angka(jumlah("keluar")) },
    { label: "Stok Expired", nilai: angka(jumlah("expired")) },
    { label: "Total Stok Akhir", nilai: angka(jumlah("stok_akhir")) },
  ];

  return (
    <div className="p-6 w-full">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Laporan Stok</h1>
          {periode.dari && (
            <p className="text-sm text-gray-500">
              Periode {tanggalID(periode.dari)} s/d {tanggalID(periode.sampai)}
            </p>
          )}
        </div>
        <button
          onClick={unduhCsv}
          disabled={loading || tampil.length === 0}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          Unduh CSV
        </button>
      </div>

      {/* Filter */}
      <form
        onSubmit={tampilkan}
        className="mb-6 flex flex-wrap items-end gap-3 rounded-xl bg-white p-4 shadow"
      >
        <div>
          <label className="mb-1 block text-sm font-medium">Dari tanggal</label>
          <input
            type="date"
            className={input}
            value={dari}
            max={sampai}
            onChange={(e) => setDari(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">
            Sampai tanggal
          </label>
          <input
            type="date"
            className={input}
            value={sampai}
            min={dari}
            onChange={(e) => setSampai(e.target.value)}
            required
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-yellow-400 px-4 py-2 font-semibold hover:bg-yellow-500"
        >
          Tampilkan
        </button>

        <div className="ml-auto flex flex-wrap gap-3">
          <select
            className={input}
            value={kategori}
            onChange={(e) => setKategori(e.target.value)}
          >
            <option value="semua">Semua kategori</option>
            {daftarKategori.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
          <input
            className={input}
            placeholder="Cari nama atau kode produk..."
            value={kataCari}
            onChange={(e) => setKataCari(e.target.value)}
          />
        </div>
      </form>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {/* Ringkasan */}
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-5">
        {ringkasan.map((r) => (
          <div key={r.label} className="rounded-xl bg-white p-4 shadow">
            <p className="text-sm text-gray-500">{r.label}</p>
            <p className="text-xl font-bold">{r.nilai}</p>
          </div>
        ))}
      </div>

      {/* Tabel */}
      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3">Kode</th>
              <th className="p-3">Produk</th>
              <th className="p-3">Kategori</th>
              <th className="p-3 text-right">Stok Awal</th>
              <th className="p-3 text-right">Masuk</th>
              <th className="p-3 text-right">Keluar</th>
              <th className="p-3 text-right">Expired</th>
              <th className="p-3 text-right">Stok Akhir</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="9" className="p-6 text-center text-gray-500">
                  Memuat data...
                </td>
              </tr>
            ) : tampil.length === 0 ? (
              <tr>
                <td colSpan="9" className="p-6 text-center text-gray-500">
                  Tidak ada data produk
                </td>
              </tr>
            ) : (
              tampil.map((r) => {
                const s = statusStok(r.stok_sekarang);
                return (
                  <tr key={r.kode_produk} className="border-t">
                    <td className="p-3 whitespace-nowrap">{r.kode_produk}</td>
                    <td className="p-3">{r.nama_produk}</td>
                    <td className="p-3">{r.kategori || "-"}</td>
                    <td className="p-3 text-right">{angka(r.stok_awal)}</td>
                    <td className="p-3 text-right text-green-700">
                      {r.masuk ? "+" + angka(r.masuk) : 0}
                    </td>
                    <td className="p-3 text-right text-blue-700">
                      {r.keluar ? "-" + angka(r.keluar) : 0}
                    </td>
                    <td className="p-3 text-right text-red-700">
                      {r.expired ? "-" + angka(r.expired) : 0}
                    </td>
                    <td className="p-3 text-right font-semibold">
                      {angka(r.stok_akhir)}
                    </td>
                    <td className="p-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${s.warna}`}
                      >
                        {s.label}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
          {!loading && tampil.length > 0 && (
            <tfoot className="border-t bg-gray-50 font-semibold">
              <tr>
                <td className="p-3" colSpan="3">
                  Total
                </td>
                <td className="p-3 text-right">{angka(jumlah("stok_awal"))}</td>
                <td className="p-3 text-right">{angka(jumlah("masuk"))}</td>
                <td className="p-3 text-right">{angka(jumlah("keluar"))}</td>
                <td className="p-3 text-right">{angka(jumlah("expired"))}</td>
                <td className="p-3 text-right">
                  {angka(jumlah("stok_akhir"))}
                </td>
                <td className="p-3"></td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      <p className="mt-3 text-xs text-gray-500">
        Status (Aman, Menipis, Habis) mengikuti stok produk saat ini. Menipis
        berarti stok {BATAS_MENIPIS} atau kurang.
      </p>
    </div>
  );
}
