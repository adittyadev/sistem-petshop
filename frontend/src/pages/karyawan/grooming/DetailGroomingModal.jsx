import { useEffect, useState } from "react";
import { X } from "lucide-react";

const API = "http://localhost:5000";

const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
const tanggalID = (t) =>
  t ? new Date(t + "T00:00:00").toLocaleDateString("id-ID") : "-";

export default function DetailGroomingModal({ kode, tutup, onBerubah }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [proses, setProses] = useState(false);

  const muat = async () => {
    try {
      const res = await fetch(`${API}/api/grooming/${kode}`);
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
      const res = await fetch(`${API}/api/grooming/${kode}/${url}`, {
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
    if (confirm("Verifikasi pembayaran grooming ini?")) kirim("verifikasi");
  };

  const ubahStatus = (status) => {
    const teks = status === "selesai" ? "menandai SELESAI" : "MEMBATALKAN";
    if (
      confirm(
        `Yakin ingin ${teks} grooming ini? Status tidak bisa diubah lagi.`,
      )
    )
      kirim("status", { status });
  };

  const info = (label, nilai) => (
    <div>
      <p className="text-gray-500">{label}</p>
      <p className="font-semibold capitalize">{nilai || "-"}</p>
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
        className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-xl bg-white shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-lg font-bold">
            Detail Grooming <span className="text-gray-500">{kode}</span>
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
                {info("Kode", data.kode_grooming)}
                {info("Tanggal", tanggalID(data.tanggal))}
                {info("Pelanggan", data.namapelanggan || "Umum")}
                {info("No. HP", data.no_hp)}
                {info("Alamat", data.alamat)}
                {info("Metode Pembayaran", data.metode_pembayaran)}
                {info("Status Pembayaran", data.status_pembayaran)}
                {info("Status", data.status)}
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
                      <th className="p-3">Layanan</th>
                      <th className="p-3">Harga</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.detail.map((d) => (
                      <tr key={d.id} className="border-t">
                        <td className="p-3">{d.jenis_layanan}</td>
                        <td className="p-3">{rupiah(d.harga)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t">
                    <tr className="font-bold">
                      <td className="p-3">Total</td>
                      <td className="p-3">{rupiah(data.total)}</td>
                    </tr>
                    <tr>
                      <td className="p-3">Dibayar</td>
                      <td className="p-3">{rupiah(data.bayar)}</td>
                    </tr>
                    <tr>
                      <td className="p-3">Kembalian</td>
                      <td className="p-3">{rupiah(data.kembalian)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {data.status === "proses" &&
                data.status_pembayaran === "menunggu" && (
                  <p className="mt-3 text-sm text-gray-500">
                    Verifikasi pembayaran dulu sebelum menandai selesai.
                  </p>
                )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap justify-end gap-2 border-t px-6 py-4">
          {data?.status === "proses" && (
            <>
              {data.status_pembayaran === "menunggu" && (
                <button
                  onClick={verifikasi}
                  disabled={proses}
                  className="rounded-lg bg-green-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
                >
                  Verifikasi Pembayaran
                </button>
              )}

              {data.status_pembayaran === "lunas" && (
                <button
                  onClick={() => ubahStatus("selesai")}
                  disabled={proses}
                  className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
                >
                  Tandai Selesai
                </button>
              )}

              <button
                onClick={() => ubahStatus("batal")}
                disabled={proses}
                className="rounded-lg bg-red-500 px-4 py-2 font-semibold text-white disabled:opacity-50"
              >
                Batalkan
              </button>
            </>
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
