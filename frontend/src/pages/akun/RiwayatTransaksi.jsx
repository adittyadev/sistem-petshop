import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Receipt } from "lucide-react";
import Stepper from "../../components/Stepper";

const API = "http://localhost:5000";
const LANGKAH = ["Di Siapkan", "Di Antar", "Di Terima"];

const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
const tanggalID = (t) =>
  t
    ? new Date(t + "T00:00:00").toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "-";

const warnaPembayaran = {
  menunggu: "bg-yellow-100 text-yellow-800",
  lunas: "bg-green-100 text-green-800",
};
const labelPembayaran = { menunggu: "Menunggu verifikasi", lunas: "Lunas" };

const posisi = (status) =>
  status === "Di Terima" ? 3 : Math.max(LANGKAH.indexOf(status), 0);

export default function RiwayatTransaksi() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API}/api/saya/transaksi`)
      .then((res) => res.json())
      .then((json) =>
        json.success ? setData(json.data) : setError(json.message),
      )
      .catch(() => setError("Gagal menghubungi server"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-slate-900">
        Riwayat Transaksi
      </h1>
      <p className="mb-6 text-slate-600">
        Daftar pembelian dan status pesananmu.
      </p>

      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          {error}
        </p>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-48 animate-pulse rounded-3xl bg-slate-200/70"
            />
          ))}
        </div>
      ) : data.length === 0 && !error ? (
        <div className="rounded-3xl bg-white p-12 text-center shadow">
          <Receipt size={40} className="mx-auto text-slate-300" />
          <p className="mt-3 font-bold text-slate-700">
            Belum ada riwayat transaksi
          </p>
          <Link
            to="/#produk"
            className="mt-4 inline-block rounded-full bg-[#E91E8C] px-6 py-2.5 text-sm font-bold text-white"
          >
            Lihat Produk
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {data.map((t, i) => (
            <div
              key={t.kode_transaksi}
              className="bb-pop rounded-3xl bg-white p-6 shadow-md"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-slate-900">{t.kode_transaksi}</p>
                  <p className="text-sm text-slate-500">
                    {tanggalID(t.tanggal)} &bull; {t.metode_pembayaran || "-"}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${warnaPembayaran[t.status_pembayaran] || ""}`}
                >
                  {labelPembayaran[t.status_pembayaran] || t.status_pembayaran}
                </span>
              </div>

              <div className="my-6">
                <Stepper
                  langkah={LANGKAH}
                  sekarang={posisi(t.status_pesanan)}
                />
                {t.status_pembayaran === "menunggu" && (
                  <p className="mt-3 text-center text-xs text-slate-500">
                    Pesanan diproses setelah pembayaran diverifikasi.
                  </p>
                )}
              </div>

              <ul className="divide-y rounded-xl border text-sm">
                {t.detail.map((d, idx) => (
                  <li
                    key={idx}
                    className="flex justify-between gap-3 px-4 py-2.5"
                  >
                    <span>
                      {d.nama_produk}{" "}
                      <span className="text-slate-400">x{d.jumlah}</span>
                    </span>
                    <span className="font-semibold">{rupiah(d.total)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 text-right">
                <span className="bb-heading text-lg font-extrabold text-[#E91E8C]">
                  {rupiah(t.total_bayar)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
