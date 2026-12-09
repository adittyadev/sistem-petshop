import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Plus } from "lucide-react";
import { konfirmasi, toast } from "../../../lib/alert";

const API = "http://localhost:5000";

export default function Layanan() {
  const [layanan, setLayanan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cari, setCari] = useState("");

  const ambilData = () =>
    fetch(`${API}/api/layanan`)
      .then((res) => res.json())
      .then((json) => {
        setError("");
        setLayanan(json.data || []);
      })
      .catch(() =>
        setError("Gagal memuat data layanan. Pastikan server berjalan."),
      )
      .finally(() => setLoading(false));

  useEffect(() => {
    ambilData();
  }, []);

  const hapus = async (id, nama) => {
    const ya = await konfirmasi({
      judul: "Hapus layanan?",
      teks: `Layanan "${nama}" akan dihapus permanen.`,
      ya: "Ya, hapus",
      bahaya: true,
    });
    if (!ya) return;

    try {
      const res = await fetch(`${API}/api/layanan/${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      toast(json.message, json.success ? "success" : "error");
      if (json.success) ambilData();
    } catch {
      toast("Gagal menghubungi server", "error");
    }
  };

  const tampil = layanan.filter((l) => {
    const q = cari.trim().toLowerCase();
    if (!q) return true;
    return l.nama_layanan?.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-800">Data Layanan</h1>
        <Link
          to="/karyawan/layanan/tambah"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
        >
          <Plus size={18} /> Tambah Layanan
        </Link>
      </div>

      <div className="relative max-w-sm">
        <Search
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="search"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
          placeholder="Cari nama layanan..."
          aria-label="Cari layanan"
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />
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
              <th className="p-3.5">No</th>
              <th className="p-3.5">Nama Layanan</th>
              <th className="p-3.5">Harga</th>
              <th className="p-3.5">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan="4" className="p-8 text-center text-slate-500">
                  Memuat data...
                </td>
              </tr>
            ) : tampil.length === 0 ? (
              <tr>
                <td colSpan="4" className="p-8 text-center text-slate-500">
                  {cari
                    ? "Tidak ada layanan yang cocok."
                    : "Belum ada layanan."}
                </td>
              </tr>
            ) : (
              tampil.map((l, i) => (
                <tr key={l.id_layanan} className="hover:bg-slate-50/80">
                  <td className="p-3.5 text-slate-500">{i + 1}</td>
                  <td className="p-3.5 font-medium text-slate-800">
                    {l.nama_layanan}
                  </td>
                  <td className="p-3.5 font-semibold text-slate-800">
                    {l.harga != null
                      ? `Rp ${Number(l.harga).toLocaleString("id-ID")}`
                      : "-"}
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/karyawan/layanan/edit/${l.id_layanan}`}
                        className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => hapus(l.id_layanan, l.nama_layanan)}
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
