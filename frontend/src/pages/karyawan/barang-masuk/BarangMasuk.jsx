import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { konfirmasi, toast } from "../../../lib/alert";

const API = "http://localhost:5000";

const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
const tanggalID = (t) =>
  t ? new Date(t + "T00:00:00").toLocaleDateString("id-ID") : "-";

export default function BarangMasuk() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const ambilData = () =>
    fetch(`${API}/api/barang-masuk`)
      .then((res) => res.json())
      .then((json) => {
        setError("");
        setData(json.data || []);
      })
      .catch(() =>
        setError("Gagal memuat data barang masuk. Pastikan server berjalan."),
      )
      .finally(() => setLoading(false));

  useEffect(() => {
    ambilData();
  }, []);

  const hapus = async (kode) => {
    const ya = await konfirmasi({
      judul: "Hapus barang masuk?",
      teks: `Data ${kode} akan dihapus dan stok produk akan dikurangi sesuai sisa barang.`,
      ya: "Ya, hapus",
      bahaya: true,
    });
    if (!ya) return;

    try {
      const res = await fetch(`${API}/api/barang-masuk/${kode}`, {
        method: "DELETE",
      });
      const json = await res.json();
      toast(json.message, json.success ? "success" : "error");
      if (json.success) ambilData();
    } catch {
      toast("Gagal menghubungi server", "error");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-800">Barang Masuk</h1>
        <Link
          to="/karyawan/barang-masuk/tambah"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
        >
          <Plus size={18} /> Tambah Barang Masuk
        </Link>
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="p-3.5">Kode</th>
              <th className="p-3.5">Tanggal</th>
              <th className="p-3.5">Supplier</th>
              <th className="p-3.5">Jumlah Item</th>
              <th className="p-3.5">Total</th>
              <th className="p-3.5">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan="6" className="p-8 text-center text-slate-500">
                  Memuat data...
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-8 text-center text-slate-500">
                  Belum ada data barang masuk
                </td>
              </tr>
            ) : (
              data.map((d) => (
                <tr key={d.kode_barang_masuk} className="hover:bg-slate-50/80">
                  <td className="p-3.5 font-mono text-xs text-slate-600">
                    {d.kode_barang_masuk}
                  </td>
                  <td className="p-3.5 text-slate-600">
                    {tanggalID(d.tanggal)}
                  </td>
                  <td className="p-3.5 font-medium text-slate-800">
                    {d.supplier || "-"}
                  </td>
                  <td className="p-3.5 text-slate-700">{d.jumlah_item}</td>
                  <td className="p-3.5 font-semibold text-slate-800">
                    {rupiah(d.total)}
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/karyawan/barang-masuk/${d.kode_barang_masuk}`}
                        className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                      >
                        Detail
                      </Link>
                      <button
                        type="button"
                        onClick={() => hapus(d.kode_barang_masuk)}
                        className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700"
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
