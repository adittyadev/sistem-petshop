import { useEffect, useRef, useState } from "react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

const API = "http://localhost:5000";

const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
const tanggalID = (t) =>
  t ? new Date(t).toLocaleDateString("id-ID", { dateStyle: "medium" }) : "-";

export default function StrukModal({ kode, tutup }) {
  const [trx, setTrx] = useState(null);
  const [error, setError] = useState("");
  const strukRef = useRef(null);

  useEffect(() => {
    console.log("STRUK MODAL TERPANGGIL");
    console.log("KODE TRANSAKSI:", kode);

    fetch(`${API}/api/transaksi/${kode}`)
      .then(async (res) => {
        const json = await res.json();

        console.log("RESPONS API STRUK:", json);

        if (!res.ok) {
          throw new Error(json.message || "Gagal mengambil struk");
        }

        setTrx(json.data);
      })
      .catch((err) => {
        console.error("ERROR STRUK:", err);
        setError(err.message || "Gagal memuat struk");
      });
  }, [kode]);

  const items = trx?.items || trx?.detail || [];

  const cetak = () => {
    const w = window.open("", "_blank", "width=400,height=600");
    w.document.write(`
      <html>
        <head>
          <title>Struk ${kode}</title>
          <style>
            @page { size: 80mm auto; margin: 4mm; }
            body { font-family: monospace; font-size: 12px; width: 72mm; margin: 0; }
          </style>
        </head>
        <body>${strukRef.current.innerHTML}</body>
      </html>
    `);
    w.document.close();
    w.focus();
    w.print();
    w.close();
  };

  const unduh = async () => {
    const canvas = await html2canvas(strukRef.current, { scale: 2 });
    const lebar = 80; // mm
    const tinggi = (canvas.height * lebar) / canvas.width;
    const pdf = new jsPDF({ unit: "mm", format: [lebar, tinggi] });
    pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, lebar, tinggi);
    pdf.save(`struk-${kode}.pdf`);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm max-h-[90vh] flex flex-col">
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="font-bold">Struk Transaksi</h2>
          <button
            onClick={tutup}
            className="text-gray-500 text-xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="p-4 overflow-y-auto bg-gray-50">
          {error ? (
            <p className="text-center text-red-600">{error}</p>
          ) : !trx ? (
            <p className="text-center text-gray-500">Memuat struk...</p>
          ) : (
            <div
              ref={strukRef}
              className="bg-white p-4 mx-auto"
              style={{
                width: 300,
                fontFamily: "monospace",
                fontSize: 12,
                color: "#000",
              }}
            >
              <div style={{ textAlign: "center", marginBottom: 8 }}>
                <div style={{ fontWeight: "bold", fontSize: 14 }}>
                  BIGBOSS PETSHOP
                </div>
                <div>Jl. Simpang Haru, Padang</div>
                <div>Telp. 0812-0000-0000</div>
              </div>

              <div style={{ borderTop: "1px dashed #000", margin: "6px 0" }} />

              <div>No &nbsp;&nbsp;: {trx.kode_transaksi}</div>
              <div>Tgl &nbsp;&nbsp;: {tanggalID(trx.tanggal)}</div>
              <div>Bayar : {trx.metode_pembayaran}</div>

              <div style={{ borderTop: "1px dashed #000", margin: "6px 0" }} />

              <div style={{ fontWeight: "bold", marginBottom: 2 }}>
                PELANGGAN
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <span style={{ width: 48, flexShrink: 0 }}>Nama</span>
                <span>: {trx.namapelanggan || "Umum"}</span>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <span style={{ width: 48, flexShrink: 0 }}>Alamat</span>
                <span style={{ wordBreak: "break-word" }}>
                  : {trx.alamat || "-"}
                </span>
              </div>

              <div style={{ borderTop: "1px dashed #000", margin: "6px 0" }} />

              {items.map((it, i) => {
                const qty = it.qty ?? it.jumlah ?? 0;
                const harga = it.harga ?? it.harga_satuan ?? 0;
                return (
                  <div key={i} style={{ marginBottom: 4 }}>
                    <div>{it.nama_barang || it.nama}</div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                      }}
                    >
                      <span>
                        {qty} x {Number(harga).toLocaleString("id-ID")}
                      </span>
                      <span>
                        {Number(it.subtotal ?? qty * harga).toLocaleString(
                          "id-ID",
                        )}
                      </span>
                    </div>
                  </div>
                );
              })}

              <div style={{ borderTop: "1px dashed #000", margin: "6px 0" }} />

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontWeight: "bold",
                }}
              >
                <span>TOTAL</span>
                <span>{rupiah(trx.total_bayar)}</span>
              </div>

              <div style={{ borderTop: "1px dashed #000", margin: "6px 0" }} />

              <div style={{ textAlign: "center" }}>
                Terima kasih atas kunjungan Anda
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t flex gap-2">
          <button
            onClick={cetak}
            disabled={!trx}
            className="flex-1 bg-slate-900 text-white py-2 rounded-lg disabled:opacity-50"
          >
            Print
          </button>
          <button
            onClick={unduh}
            disabled={!trx}
            className="flex-1 bg-yellow-400 hover:bg-yellow-500 font-semibold py-2 rounded-lg disabled:opacity-50"
          >
            Download
          </button>
          <button onClick={tutup} className="px-4 py-2 bg-gray-200 rounded-lg">
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
