import { useEffect, useState } from "react";
import { X } from "lucide-react";

const API = "http://localhost:5000";
const URUTAN = ["Di Siapkan", "Di Antar", "Di Terima"];

const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
const tanggalID = (t) =>
  t ? new Date(t + "T00:00:00").toLocaleDateString("id-ID") : "-";

export default function DetailTransaksiModal({ kode, tutup, onBerubah }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [proses, setProses] = useState(false);

  const muat = async () => {
    try {
      const res = await fetch(`${API}/api/transaksi/${kode}`);
      const json = await res.json();
      if (!json.success) return setError(json.message);
      setData(json.data);
    } catch {
      setError("Gagal menghubungi server");
    }
  };

  useEffect(() => {
    muat();
  }, [kode]);

  // Tutup dengan Esc, kunci scroll halaman selama modal terbuka
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && tutup();
    window.addEventListener("keydown", onKey);
    const lama = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = lama;
    };
  }, [tutup]);

  const kirim = async (url, body) => {
    setProses(true);
    try {
      const res = await fetch(`${API}/api/transaksi/${kode}/${url}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = await res.json();
      alert(json.message);
      if (json.success) {
        await muat();
        onBerubah?.();
      }
    } finally {
      setProses(false);
    }
  };

  const verifikasi = () => {
    if (confirm("Verifikasi pembayaran transaksi ini?")) kirim("verifikasi");
  };

  const ubahStatus = (status) => {
    if (confirm(`Ubah status pesanan menjadi "${status}"?`))
      kirim("status", { status_pesanan: status });
  };

  const statusSekarang = data?.status_pesanan || "Di Siapkan";
  const statusBerikut = URUTAN[URUTAN.indexOf(statusSekarang) + 1];

  const info = (label, nilai) => (
    <div>
      <p className="text-gray-500">{label}</p>
      <p className="font-semibold">{nilai || "-"}</p>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={tutup}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-xl bg-white shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-lg font-bold">
            Detail Transaksi <span className="text-gray-500">{kode}</span>
          </h2>
          <button
            onClick={tutup}
            aria-label="Tutup"
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* Isi */}
        <div className="overflow-y-auto p-6">
          {error ? (
            <p className="text-red-600">{error}</p>
          ) : !data ? (
            <p className="text-gray-500">Memuat data...</p>
          ) : (
            <>
              <div className="mb-4 grid grid-cols-2 gap-4 text-sm md:grid-cols-3">
                {info("Kode", data.kode_transaksi)}
                {info("Tanggal", tanggalID(data.tanggal))}
                {info("Jenis", data.jenis_transaksi)}
                {info("Pelanggan", data.namapelanggan || "Umum")}
                {info("No. HP", data.no_hp)}
                {info("Alamat", data.alamat)}
                {info("Metode Pembayaran", data.metode_pembayaran)}
                {info("Status Pembayaran", data.status_pembayaran)}
                {info("Waktu Bayar", data.waktu_bayar)}
                {info("Status Pesanan", statusSekarang)}
              </div>

              {data.bukti_pembayaran && (
                <div className="mb-4">
                  <p className="mb-2 text-sm text-gray-500">Bukti Pembayaran</p>
                  <img
                    src={`${API}/uploads/bukti/${data.bukti_pembayaran}`}
                    alt="Bukti pembayaran"
                    className="max-h-64 rounded border"
                  />
                </div>
              )}

              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="p-3">Produk</th>
                      <th className="p-3">Harga</th>
                      <th className="p-3">Jumlah</th>
                      <th className="p-3">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.detail.map((d) => (
                      <tr key={d.id} className="border-t">
                        <td className="p-3">
                          {d.produk_id} - {d.nama_produk}
                        </td>
                        <td className="p-3">{rupiah(d.harga)}</td>
                        <td className="p-3">{d.jumlah}</td>
                        <td className="p-3">{rupiah(d.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t">
                    <tr className="font-bold">
                      <td className="p-3" colSpan="3">
                        Total Bayar
                      </td>
                      <td className="p-3">{rupiah(data.total_bayar)}</td>
                    </tr>
                    <tr>
                      <td className="p-3" colSpan="3">
                        Dibayar
                      </td>
                      <td className="p-3">{rupiah(data.bayar)}</td>
                    </tr>
                    <tr>
                      <td className="p-3" colSpan="3">
                        Kembalian
                      </td>
                      <td className="p-3">{rupiah(data.kembalian)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap justify-end gap-2 border-t px-6 py-4">
          {data?.status_pembayaran === "menunggu" && (
            <button
              onClick={verifikasi}
              disabled={proses}
              className="rounded-lg bg-green-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
            >
              Verifikasi Pembayaran
            </button>
          )}

          {data?.status_pembayaran === "lunas" && statusBerikut && (
            <button
              onClick={() => ubahStatus(statusBerikut)}
              disabled={proses}
              className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
            >
              Ubah ke "{statusBerikut}"
            </button>
          )}

          <button
            onClick={tutup}
            className="rounded-lg bg-gray-200 px-4 py-2 font-medium"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
