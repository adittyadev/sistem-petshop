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

const statusBatch = (r) => {
  if (r.status_expired) return "Expired (diproses)";
  if (r.jumlah_tersisa <= 0) return "Habis";
  if (r.tanggal_expired && r.tanggal_expired < hariIni()) return "Expired";
  return "Tersedia";
};

// Definisi kolom dipakai bersama oleh tabel, CSV, dan PDF
const KOLOM = {
  nota: [
    { judul: "Kode", field: "kode_barang_masuk" },
    { judul: "Tanggal", field: "tanggal", format: tanggalID },
    { judul: "Supplier", field: "supplier" },
    { judul: "Petugas", field: "petugas" },
    { judul: "Produk", field: "produk", lebar: true },
    {
      judul: "Jenis",
      field: "jumlah_jenis",
      format: angka,
      kanan: true,
      jumlahkan: true,
    },
    {
      judul: "Qty",
      field: "jumlah_item",
      format: angka,
      kanan: true,
      jumlahkan: true,
    },
    {
      judul: "Total",
      field: "total",
      format: rupiah,
      kanan: true,
      jumlahkan: true,
    },
  ],
  rincian: [
    { judul: "Kode", field: "kode_barang_masuk" },
    { judul: "Tanggal", field: "tanggal", format: tanggalID },
    { judul: "Supplier", field: "supplier" },
    { judul: "Produk", field: "nama_produk" },
    { judul: "Harga", field: "harga", format: rupiah, kanan: true },
    {
      judul: "Qty",
      field: "jumlah",
      format: angka,
      kanan: true,
      jumlahkan: true,
    },
    {
      judul: "Sisa",
      field: "jumlah_tersisa",
      format: angka,
      kanan: true,
      jumlahkan: true,
    },
    {
      judul: "Total",
      field: "total",
      format: rupiah,
      kanan: true,
      jumlahkan: true,
    },
    { judul: "Tgl Expired", field: "tanggal_expired", format: tanggalID },
    { judul: "Status", field: "status" },
  ],
};

const isiSel = (kolom, r) =>
  kolom.format ? kolom.format(r[kolom.field]) : r[kolom.field] || "-";

export default function LaporanBarangMasuk() {
  const [dari, setDari] = useState(awalBulan());
  const [sampai, setSampai] = useState(hariIni());
  const [supplier, setSupplier] = useState("");
  const [mode, setMode] = useState("nota");
  const [laporan, setLaporan] = useState({
    dari: "",
    sampai: "",
    supplier: "",
    daftar_supplier: [],
    rows: [],
    rincian: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [kataCari, setKataCari] = useState("");

  const muat = () => {
    const query = new URLSearchParams({ dari, sampai, supplier }).toString();

    return fetch(`${API}/api/laporan/barang-masuk?${query}`)
      .then((res) => res.json())
      .then((json) => {
        if (!json.success) {
          setLaporan((lama) => ({ ...lama, rows: [], rincian: [] }));
          return setError(json.message);
        }
        setError("");
        setLaporan(json.data);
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

  const kolom = KOLOM[mode];
  const sumber =
    mode === "nota"
      ? laporan.rows
      : laporan.rincian.map((r) => ({ ...r, status: statusBatch(r) }));

  const tampil = sumber.filter((r) => {
    const kata = kataCari.toLowerCase();
    return [
      r.kode_barang_masuk,
      r.supplier,
      r.petugas,
      r.produk,
      r.nama_produk,
    ].some((v) => (v || "").toLowerCase().includes(kata));
  });

  const jumlah = (field) => tampil.reduce((s, r) => s + (r[field] || 0), 0);

  // Baris total: label di kolom pertama, angka di kolom yang dijumlahkan
  const barisTotal = kolom.map((k, i) => {
    if (i === 0) return "Total";
    return k.jumlahkan ? k.format(jumlah(k.field)) : "";
  });

  const namaFile = (ekstensi) =>
    `laporan-barang-masuk-${mode}-${laporan.dari}-sd-${laporan.sampai}.${ekstensi}`;

  const unduhCsv = () => {
    const teks = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const kepala = kolom.map((k) => k.judul);
    // Angka dan tanggal dibiarkan mentah supaya bisa dihitung di Excel
    const isi = tampil.map((r) =>
      kolom.map((k) =>
        k.kanan || k.format === tanggalID
          ? (r[k.field] ?? "")
          : teks(r[k.field]),
      ),
    );
    const csv = [kepala, ...isi].map((b) => b.join(";")).join("\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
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
    doc.text(
      mode === "nota" ? "Laporan Barang Masuk" : "Laporan Rincian Barang Masuk",
      14,
      21,
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(
      `Periode: ${tanggalID(laporan.dari)} s/d ${tanggalID(laporan.sampai)}`,
      14,
      27,
    );
    doc.text(`Supplier: ${laporan.supplier || "Semua supplier"}`, 14, 32);
    doc.text(`Dicetak: ${new Date().toLocaleString("id-ID")}`, lebar - 14, 27, {
      align: "right",
    });

    autoTable(doc, {
      startY: 37,
      head: [kolom.map((k) => k.judul)],
      body: tampil.map((r) => kolom.map((k) => isiSel(k, r))),
      foot: [barisTotal],
      showFoot: "lastPage",
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [15, 23, 42] },
      footStyles: {
        fillColor: [241, 245, 249],
        textColor: 0,
        fontStyle: "bold",
      },
      columnStyles: Object.fromEntries(
        kolom.map((k, i) => [
          i,
          {
            ...(k.kanan && { halign: "right" }),
            ...(k.lebar && { cellWidth: 70 }),
          },
        ]),
      ),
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
          <h1 className="text-2xl font-bold">Laporan Barang Masuk</h1>
          {laporan.dari && (
            <p className="text-sm text-gray-500">
              Periode {tanggalID(laporan.dari)} s/d {tanggalID(laporan.sampai)}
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
          <label className="mb-1 block text-sm font-medium">Supplier</label>
          <select
            className={input}
            value={supplier}
            onChange={(e) => setSupplier(e.target.value)}
          >
            <option value="">Semua supplier</option>
            {laporan.daftar_supplier.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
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

      {/* Pilihan tampilan dan pencarian */}
      <div className="mb-3 flex flex-wrap justify-between gap-3">
        <div className="flex gap-2">
          {[
            ["nota", "Per Nota"],
            ["rincian", "Rincian Produk"],
          ].map(([nilai, label]) => (
            <button
              key={nilai}
              type="button"
              onClick={() => setMode(nilai)}
              className={`rounded-lg px-4 py-2 text-sm font-medium ${
                mode === nilai ? "bg-slate-900 text-white" : "bg-gray-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          className={input + " w-full md:w-80"}
          placeholder="Cari kode, supplier, atau produk..."
          value={kataCari}
          onChange={(e) => setKataCari(e.target.value)}
        />
      </div>

      {/* Tabel */}
      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100">
            <tr>
              {kolom.map((k) => (
                <th
                  key={k.field}
                  className={`p-3 ${k.kanan ? "text-right" : ""}`}
                >
                  {k.judul}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={kolom.length}
                  className="p-6 text-center text-gray-500"
                >
                  Memuat data...
                </td>
              </tr>
            ) : tampil.length === 0 ? (
              <tr>
                <td
                  colSpan={kolom.length}
                  className="p-6 text-center text-gray-500"
                >
                  Tidak ada data barang masuk
                </td>
              </tr>
            ) : (
              tampil.map((r) => (
                <tr
                  key={mode === "nota" ? r.kode_barang_masuk : r.detail_id}
                  className="border-t"
                >
                  {kolom.map((k) => (
                    <td
                      key={k.field}
                      title={k.lebar ? r[k.field] : undefined}
                      className={`p-3 ${
                        k.lebar ? "max-w-64 truncate" : "whitespace-nowrap"
                      } ${k.kanan ? "text-right" : ""}`}
                    >
                      {isiSel(k, r)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
          {!loading && tampil.length > 0 && (
            <tfoot className="border-t bg-gray-50 font-semibold">
              <tr>
                {kolom.map((k, i) => (
                  <td
                    key={k.field}
                    className={`p-3 whitespace-nowrap ${k.kanan ? "text-right" : ""}`}
                  >
                    {barisTotal[i]}
                  </td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      <p className="mt-3 text-xs text-gray-500">
        Sisa dan status menunjukkan kondisi saat ini, bukan kondisi pada akhir
        periode.
      </p>
    </div>
  );
}
