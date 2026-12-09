import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Plus } from "lucide-react";
import { konfirmasi, toast } from "../../../lib/alert";

const API = "http://localhost:5000";

export default function Pelanggan() {
  const [pelanggan, setPelanggan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cari, setCari] = useState("");

  const ambilData = () =>
    fetch(`${API}/api/pelanggan`)
      .then((res) => res.json())
      .then((json) => {
        setError("");
        setPelanggan(json.data || []);
      })
      .catch(() =>
        setError("Gagal memuat data pelanggan. Pastikan server berjalan."),
      )
      .finally(() => setLoading(false));

  useEffect(() => {
    ambilData();
  }, []);

  const hapus = async (id, nama) => {
    const ya = await konfirmasi({
      judul: "Hapus pelanggan?",
      teks: `Data pelanggan "${nama}" akan dihapus permanen.`,
      ya: "Ya, hapus",
      bahaya: true,
    });
    if (!ya) return;

    try {
      const res = await fetch(`${API}/api/pelanggan/${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      toast(json.message, json.success ? "success" : "error");
      if (json.success) ambilData();
    } catch {
      toast("Gagal menghubungi server", "error");
    }
  };

  const tampil = pelanggan.filter((p) => {
    const q = cari.trim().toLowerCase();
    if (!q) return true;
    return (
      p.namapelanggan?.toLowerCase().includes(q) ||
      p.no_hp?.toLowerCase().includes(q) ||
      p.alamat?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-800">Data Pelanggan</h1>
        <Link
          to="/karyawan/pelanggan/tambah"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
        >
          <Plus size={18} /> Tambah Pelanggan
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
          placeholder="Cari nama, no. HP, atau alamat..."
          aria-label="Cari pelanggan"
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
              <th className="p-3.5">Foto</th>
              <th className="p-3.5">Nama</th>
              <th className="p-3.5">No. HP</th>
              <th className="p-3.5">Alamat</th>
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
            ) : tampil.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-8 text-center text-slate-500">
                  {cari
                    ? "Tidak ada pelanggan yang cocok."
                    : "Belum ada pelanggan."}
                </td>
              </tr>
            ) : (
              tampil.map((p, i) => (
                <tr key={p.idpelanggan} className="hover:bg-slate-50/80">
                  <td className="p-3.5 text-slate-500">{i + 1}</td>
                  <td className="p-3.5">
                    {p.foto ? (
                      <img
                        src={`${API}/uploads/pelanggan/${p.foto}`}
                        alt={p.namapelanggan}
                        className="h-12 w-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-sm font-bold text-slate-500">
                        {p.namapelanggan?.charAt(0)?.toUpperCase() || "?"}
                      </div>
                    )}
                  </td>
                  <td className="p-3.5 font-medium text-slate-800">
                    {p.namapelanggan}
                  </td>
                  <td className="p-3.5 text-slate-600">{p.no_hp || "-"}</td>
                  <td className="p-3.5 text-slate-600">{p.alamat || "-"}</td>
                  <td className="p-3.5">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/karyawan/pelanggan/edit/${p.idpelanggan}`}
                        className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => hapus(p.idpelanggan, p.namapelanggan)}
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
