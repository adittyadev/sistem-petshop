import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Scissors } from "lucide-react";
import Stepper from "../../components/Stepper";

const API = "http://localhost:5000";
const LANGKAH = ["Terdaftar", "Diproses", "Selesai"];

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

export default function StatusGrooming() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API}/api/saya/grooming`)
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
        Status Grooming
      </h1>
      <p className="mb-6 text-slate-600">
        Pantau perkembangan grooming hewan kesayanganmu.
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
          <Scissors size={40} className="mx-auto text-slate-300" />
          <p className="mt-3 font-bold text-slate-700">
            Belum ada riwayat grooming
          </p>
          <Link
            to="/#layanan"
            className="mt-4 inline-block rounded-full bg-[#E91E8C] px-6 py-2.5 text-sm font-bold text-white"
          >
            Lihat Layanan
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {data.map((g, i) => (
            <div
              key={g.kode_grooming}
              className="bb-pop rounded-3xl bg-white p-6 shadow-md"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-slate-900">{g.kode_grooming}</p>
                  <p className="text-sm text-slate-500">
                    {tanggalID(g.tanggal)}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${warnaPembayaran[g.status_pembayaran] || ""}`}
                >
                  {labelPembayaran[g.status_pembayaran] || g.status_pembayaran}
                </span>
              </div>

              <div className="my-6">
                {g.status === "batal" ? (
                  <p className="rounded-xl bg-red-50 px-4 py-3 text-center text-sm font-bold text-red-600">
                    Grooming ini dibatalkan
                  </p>
                ) : (
                  <Stepper
                    langkah={LANGKAH}
                    sekarang={g.status === "selesai" ? 3 : 1}
                  />
                )}
              </div>

              <ul className="divide-y rounded-xl border text-sm">
                {g.detail.map((d, idx) => (
                  <li key={idx} className="flex justify-between px-4 py-2.5">
                    <span>{d.jenis_layanan}</span>
                    <span className="font-semibold">{rupiah(d.harga)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm text-slate-500">
                  {g.metode_pembayaran || "-"}
                </span>
                <span className="bb-heading text-lg font-extrabold text-[#E91E8C]">
                  {rupiah(g.total)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
