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

const warnaPembayaran = {
  menunggu: "bg-yellow-100 text-yellow-800",
  lunas: "bg-green-100 text-green-800",
};
const warnaStatus = {
  proses: "bg-blue-100 text-blue-800",
  selesai: "bg-green-100 text-green-800",
  batal: "bg-red-100 text-red-800",
};

const labelPembayaran = {
  lunas: "Lunas",
  menunggu: "Menunggu verifikasi",
  semua: "Semua",
};
const labelStatus = {
  tidak_batal: "Selain batal",
  proses: "Proses",
  selesai: "Selesai",
  batal: "Batal",
  semua: "Semua",
};

export default function LaporanGrooming() {
  const [dari, setDari] = useState(awalBulan());
  const [sampai, setSampai] = useState(hariIni());
  const [metode, setMetode] = useState("semua");
  const [pembayaran, setPembayaran] = useState("lunas");
  const [status, setStatus] = useState("tidak_batal");
  const [periode, setPeriode] = useState({ dari: "", sampai: "" });
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [kataCari, setKataCari] = useState("");

  const muat = () => {
    const query = new URLSearchParams({
      dari,
      sampai,
      metode,
      pembayaran,
      status,
    }).toString();

    return fetch(`${API}/api/laporan/grooming?${query}`)
      .then((res) => res.json())
      .then((json) => {
        if (!json.success) {
          setRows([]);
          return setError(json.message);
        }
        setError("");
        setRows(json.data.grooming);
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
      (r.kode_grooming || "").toLowerCase().includes(kata) ||
      (r.namapelanggan || "umum").toLowerCase().includes(kata) ||
      (r.layanan || "").toLowerCase().includes(kata)
    );
  });

  const totalPendapatan = tampil.reduce((s, r) => s + (r.total || 0), 0);
  const totalLayanan = tampil.reduce((s, r) => s + (r.jumlah_layanan || 0), 0);

  const namaFile = (ekstensi) =>
    `laporan-grooming-${periode.dari}-sd-${periode.sampai}.${ekstensi}`;

  const unduhCsv = () => {
    const kepala = [
      "Kode",
      "Tanggal",
      "Pelanggan",
      "Layanan",
      "Jumlah Layanan",
      "Metode",
      "Pembayaran",
      "Status",
      "Total",
    ];
    const teks = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const isi = tampil.map((r) => [
      r.kode_grooming,
      r.tanggal,
      teks(r.namapelanggan || "Umum"),
      teks(r.layanan),
      r.jumlah_layanan,
      r.metode_pembayaran || "-",
      r.status_pembayaran,
      r.status,
      r.total,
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
    doc.text("Laporan Layanan Grooming", 14, 21);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(
      `Periode: ${tanggalID(periode.dari)} s/d ${tanggalID(periode.sampai)}`,
      14,
      27,
    );
    doc.text(
      `Metode: ${metode === "semua" ? "Semua" : metode}   |   Pembayaran: ${
        labelPembayaran[pembayaran]
      }   |   Status: ${labelStatus[status]}`,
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
          "Kode",
          "Tanggal",
          "Pelanggan",
          "Layanan",
          "Jml",
          "Metode",
          "Pembayaran",
          "Status",
          "Total",
        ],
      ],
      body: tampil.map((r) => [
        r.kode_grooming,
        tanggalID(r.tanggal),
        r.namapelanggan || "Umum",
        r.layanan || "-",
        angka(r.jumlah_layanan),
        r.metode_pembayaran || "-",
        r.status_pembayaran,
        r.status,
        rupiah(r.total),
      ]),
      foot: [
        [
          "Total",
          "",
          "",
          "",
          angka(totalLayanan),
          "",
          "",
          "",
          rupiah(totalPendapatan),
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
        3: { cellWidth: 70 },
        4: { halign: "right" },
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
          <h1 className="text-2xl font-bold">Laporan Grooming</h1>
          {periode.dari && (
            <p className="text-sm text-gray-500">
              Periode {tanggalID(periode.dari)} s/d {tanggalID(periode.sampai)}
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
          <label className="mb-1 block text-sm font-medium">Metode</label>
          <select
            className={input}
            value={metode}
            onChange={(e) => setMetode(e.target.value)}
          >
            <option value="semua">Semua</option>
            <option value="Cash">Cash</option>
            <option value="QRIS">QRIS</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Pembayaran</label>
          <select
            className={input}
            value={pembayaran}
            onChange={(e) => setPembayaran(e.target.value)}
          >
            <option value="lunas">Lunas</option>
            <option value="menunggu">Menunggu verifikasi</option>
            <option value="semua">Semua</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Status</label>
          <select
            className={input}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="tidak_batal">Selain batal</option>
            <option value="proses">Proses</option>
            <option value="selesai">Selesai</option>
            <option value="batal">Batal</option>
            <option value="semua">Semua</option>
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
          placeholder="Cari kode, pelanggan, atau layanan..."
          value={kataCari}
          onChange={(e) => setKataCari(e.target.value)}
        />
      </div>

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3">Kode</th>
              <th className="p-3">Tanggal</th>
              <th className="p-3">Pelanggan</th>
              <th className="p-3">Layanan</th>
              <th className="p-3 text-right">Jml</th>
              <th className="p-3">Metode</th>
              <th className="p-3">Pembayaran</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Total</th>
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
                  Tidak ada data grooming pada periode ini
                </td>
              </tr>
            ) : (
              tampil.map((r) => (
                <tr key={r.kode_grooming} className="border-t">
                  <td className="p-3 whitespace-nowrap">{r.kode_grooming}</td>
                  <td className="p-3 whitespace-nowrap">
                    {tanggalID(r.tanggal)}
                  </td>
                  <td className="p-3">{r.namapelanggan || "Umum"}</td>
                  <td className="max-w-xs truncate p-3" title={r.layanan || ""}>
                    {r.layanan || "-"}
                  </td>
                  <td className="p-3 text-right">{angka(r.jumlah_layanan)}</td>
                  <td className="p-3">{r.metode_pembayaran || "-"}</td>
                  <td className="p-3">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium capitalize ${warnaPembayaran[r.status_pembayaran] || ""}`}
                    >
                      {r.status_pembayaran}
                    </span>
                  </td>
                  <td className="p-3">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium capitalize ${warnaStatus[r.status] || ""}`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="p-3 whitespace-nowrap text-right font-semibold">
                    {rupiah(r.total)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          {!loading && tampil.length > 0 && (
            <tfoot className="border-t bg-gray-50 font-semibold">
              <tr>
                <td className="p-3" colSpan="4">
                  Total
                </td>
                <td className="p-3 text-right">{angka(totalLayanan)}</td>
                <td className="p-3" colSpan="3"></td>
                <td className="p-3 whitespace-nowrap text-right">
                  {rupiah(totalPendapatan)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
