import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const API = "http://localhost:5000";

const hariIni = () => new Date().toLocaleDateString("sv-SE");
const awalBulan = () => hariIni().slice(0, 8) + "01";
const angka = (n) => Number(n || 0).toLocaleString("id-ID");
const rupiah = (n) => "Rp " + angka(n);
const tanggalID = (t) =>
  t ? new Date(t + "T00:00:00").toLocaleDateString("id-ID") : "-";

export default function LaporanPelanggan() {
  const [dari, setDari] = useState(awalBulan());
  const [sampai, setSampai] = useState(hariIni());
  const [tampilFilter, setTampilFilter] = useState("semua");
  const [periode, setPeriode] = useState({ dari: "", sampai: "" });
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [kataCari, setKataCari] = useState("");

  const muat = () => {
    const query = new URLSearchParams({
      dari,
      sampai,
      tampil: tampilFilter,
    }).toString();

    return fetch(`${API}/api/laporan/pelanggan?${query}`)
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
  };

  useEffect(() => {
    muat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tampilkan = (e) => {
    e.preventDefault();
    setLoading(true);
    muat();
  };

  const tampil = rows.filter((r) => {
    const kata = kataCari.toLowerCase();
    return (
      (r.namapelanggan || "").toLowerCase().includes(kata) ||
      (r.no_hp || "").includes(kata) ||
      (r.alamat || "").toLowerCase().includes(kata)
    );
  });

  const jumlah = (field) => tampil.reduce((s, r) => s + (r[field] || 0), 0);

  const namaFile = (ekstensi) =>
    `laporan-pelanggan-${periode.dari}-sd-${periode.sampai}.${ekstensi}`;

  const unduhCsv = () => {
    const kepala = [
      "Nama",
      "No HP",
      "Alamat",
      "Terdaftar",
      "Jumlah Transaksi",
      "Belanja Produk",
      "Jumlah Grooming",
      "Biaya Grooming",
      "Total",
      "Terakhir Aktif",
    ];
    const teks = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const isi = tampil.map((r) => [
      teks(r.namapelanggan),
      teks(r.no_hp),
      teks(r.alamat),
      r.terdaftar || "",
      r.jumlah_transaksi,
      r.total_transaksi,
      r.jumlah_grooming,
      r.total_grooming,
      r.total,
      r.terakhir || "",
    ]);
    const csv = [kepala, ...isi].map((b) => b.join(";")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = namaFile("csv");
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const unduhPdf = () => {
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });
    const lebar = doc.internal.pageSize.getWidth();

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("BigBoss Petshop", 14, 14);
    doc.setFontSize(12);
    doc.text("Laporan Pelanggan", 14, 21);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(
      `Periode aktivitas: ${tanggalID(periode.dari)} s/d ${tanggalID(periode.sampai)}`,
      14,
      27,
    );
    doc.text(
      `Tampilkan: ${
        tampilFilter === "aktif" ? "Hanya yang bertransaksi" : "Semua pelanggan"
      }`,
      14,
      32,
    );
    doc.text(`Dicetak: ${new Date().toLocaleString("id-ID")}`, lebar - 14, 27, {
      align: "right",
    });

    autoTable(doc, {
      startY: 37,
      head: [
        [
          "Nama",
          "No. HP",
          "Alamat",
          "Terdaftar",
          "Transaksi",
          "Belanja Produk",
          "Grooming",
          "Biaya Grooming",
          "Total",
          "Terakhir Aktif",
        ],
      ],
      body: tampil.map((r) => [
        r.namapelanggan || "-",
        r.no_hp || "-",
        r.alamat || "-",
        tanggalID(r.terdaftar),
        angka(r.jumlah_transaksi),
        rupiah(r.total_transaksi),
        angka(r.jumlah_grooming),
        rupiah(r.total_grooming),
        rupiah(r.total),
        tanggalID(r.terakhir),
      ]),
      foot: [
        [
          "Total",
          "",
          "",
          "",
          angka(jumlah("jumlah_transaksi")),
          rupiah(jumlah("total_transaksi")),
          angka(jumlah("jumlah_grooming")),
          rupiah(jumlah("total_grooming")),
          rupiah(jumlah("total")),
          "",
        ],
      ],
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [15, 23, 42] },
      footStyles: {
        fillColor: [241, 245, 249],
        textColor: 0,
        fontStyle: "bold",
      },
      columnStyles: {
        4: { halign: "right" },
        5: { halign: "right" },
        6: { halign: "right" },
        7: { halign: "right" },
        8: { halign: "right" },
      },
      didDrawPage: () => {
        doc.setFontSize(8);
        doc.text(
          `Halaman ${doc.getCurrentPageInfo().pageNumber}`,
          lebar - 14,
          doc.internal.pageSize.getHeight() - 8,
          { align: "right" },
        );
      },
    });

    doc.save(namaFile("pdf"));
  };

  const input =
    "border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400";

  return (
    <div className="p-6 w-full">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Laporan Pelanggan</h1>
          {periode.dari && (
            <p className="text-sm text-gray-500">
              Aktivitas {tanggalID(periode.dari)} s/d{" "}
              {tanggalID(periode.sampai)}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={unduhCsv}
            disabled={loading || tampil.length === 0}
            className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-300 disabled:opacity-50"
          >
            Unduh CSV
          </button>
          <button
            onClick={unduhPdf}
            disabled={loading || tampil.length === 0}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            Unduh PDF
          </button>
        </div>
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
        <div>
          <label className="mb-1 block text-sm font-medium">Tampilkan</label>
          <select
            className={input}
            value={tampilFilter}
            onChange={(e) => setTampilFilter(e.target.value)}
          >
            <option value="semua">Semua pelanggan</option>
            <option value="aktif">Hanya yang bertransaksi</option>
          </select>
        </div>
        <button
          type="submit"
          className="rounded-lg bg-yellow-400 px-4 py-2 font-semibold hover:bg-yellow-500"
        >
          Tampilkan
        </button>
      </form>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {/* Tabel */}
      <div className="mb-3 flex justify-end">
        <input
          className={input + " w-full md:w-80"}
          placeholder="Cari nama, no. HP, atau alamat..."
          value={kataCari}
          onChange={(e) => setKataCari(e.target.value)}
        />
      </div>

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3">Nama</th>
              <th className="p-3">No. HP</th>
              <th className="p-3">Alamat</th>
              <th className="p-3">Terdaftar</th>
              <th className="p-3 text-right">Transaksi</th>
              <th className="p-3 text-right">Belanja Produk</th>
              <th className="p-3 text-right">Grooming</th>
              <th className="p-3 text-right">Biaya Grooming</th>
              <th className="p-3 text-right">Total</th>
              <th className="p-3">Terakhir Aktif</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="10" className="p-6 text-center text-gray-500">
                  Memuat data...
                </td>
              </tr>
            ) : tampil.length === 0 ? (
              <tr>
                <td colSpan="10" className="p-6 text-center text-gray-500">
                  Tidak ada data pelanggan
                </td>
              </tr>
            ) : (
              tampil.map((r) => (
                <tr key={r.idpelanggan} className="border-t">
                  <td className="p-3 font-medium">{r.namapelanggan || "-"}</td>
                  <td className="p-3 whitespace-nowrap">{r.no_hp || "-"}</td>
                  <td className="max-w-48 truncate p-3" title={r.alamat || ""}>
                    {r.alamat || "-"}
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    {tanggalID(r.terdaftar)}
                  </td>
                  <td className="p-3 text-right">
                    {angka(r.jumlah_transaksi)}
                  </td>
                  <td className="p-3 whitespace-nowrap text-right">
                    {rupiah(r.total_transaksi)}
                  </td>
                  <td className="p-3 text-right">{angka(r.jumlah_grooming)}</td>
                  <td className="p-3 whitespace-nowrap text-right">
                    {rupiah(r.total_grooming)}
                  </td>
                  <td className="p-3 whitespace-nowrap text-right font-semibold">
                    {rupiah(r.total)}
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    {tanggalID(r.terakhir)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          {!loading && tampil.length > 0 && (
            <tfoot className="border-t bg-gray-50 font-semibold">
              <tr>
                <td className="p-3" colSpan="4">
                  Total ({angka(tampil.length)} pelanggan)
                </td>
                <td className="p-3 text-right">
                  {angka(jumlah("jumlah_transaksi"))}
                </td>
                <td className="p-3 whitespace-nowrap text-right">
                  {rupiah(jumlah("total_transaksi"))}
                </td>
                <td className="p-3 text-right">
                  {angka(jumlah("jumlah_grooming"))}
                </td>
                <td className="p-3 whitespace-nowrap text-right">
                  {rupiah(jumlah("total_grooming"))}
                </td>
                <td className="p-3 whitespace-nowrap text-right">
                  {rupiah(jumlah("total"))}
                </td>
                <td className="p-3"></td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      <p className="mt-3 text-xs text-gray-500">
        Hanya transaksi lunas dan grooming lunas (tidak batal) yang dihitung.
        Transaksi tanpa pelanggan (Umum) tidak ikut.
      </p>
    </div>
  );
}
