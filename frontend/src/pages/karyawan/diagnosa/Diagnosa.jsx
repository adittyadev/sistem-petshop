import { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { Plus, Pencil, Trash2, Package, Search, X } from "lucide-react";
import { API } from "../../../lib/publik";
import { getToken } from "../../../lib/auth";

const KELOMPOK = ["Gejala", "Makanan", "Lainnya"];
const WARNA = {
  Gejala: "bg-red-100 text-red-700",
  Makanan: "bg-amber-100 text-amber-700",
  Lainnya: "bg-sky-100 text-sky-700",
};
const FORM_KOSONG = {
  id_diagnosa: null,
  nama_diagnosa: "",
  kelompok: "Gejala",
};

const kirim = async (url, method = "GET", body) => {
  const res = await fetch(`${API}${url}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  if (!res.ok || json.success === false) {
    throw new Error(json.message || "Terjadi kesalahan");
  }
  return json;
};

export default function Diagnosa() {
  const [data, setData] = useState([]);
  const [produk, setProduk] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("Semua");
  const [cari, setCari] = useState("");

  const [form, setForm] = useState(null); // null = modal tertutup
  const [atur, setAtur] = useState(null); // diagnosa yang sedang diatur produknya
  const [terpilih, setTerpilih] = useState([]);
  const [cariProduk, setCariProduk] = useState("");
  const [simpan, setSimpan] = useState(false);

  const muat = async () => {
    try {
      const json = await kirim("/api/diagnosa");
      setData(json.data || []);
    } catch (e) {
      Swal.fire("Gagal", e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    muat();
    kirim("/api/produk")
      .then((j) => setProduk(j.data || []))
      .catch(() => setProduk([]));
  }, []);

  const tampil = useMemo(
    () =>
      data.filter(
        (d) =>
          (filter === "Semua" || d.kelompok === filter) &&
          d.nama_diagnosa.toLowerCase().includes(cari.toLowerCase()),
      ),
    [data, filter, cari],
  );

  const produkTampil = useMemo(
    () =>
      produk.filter((p) =>
        `${p.kode_produk} ${p.nama_produk} ${p.kategori ?? ""}`
          .toLowerCase()
          .includes(cariProduk.toLowerCase()),
      ),
    [produk, cariProduk],
  );

  /* ===== Tambah / ubah ===== */
  const submitForm = async (e) => {
    e.preventDefault();
    setSimpan(true);
    try {
      const body = {
        nama_diagnosa: form.nama_diagnosa,
        kelompok: form.kelompok,
      };
      const json = form.id_diagnosa
        ? await kirim(`/api/diagnosa/${form.id_diagnosa}`, "PUT", body)
        : await kirim("/api/diagnosa", "POST", body);
      setForm(null);
      await muat();
      Swal.fire({
        icon: "success",
        title: json.message,
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (e) {
      Swal.fire("Gagal", e.message, "error");
    } finally {
      setSimpan(false);
    }
  };

  /* ===== Hapus ===== */
  const hapus = async (d) => {
    const ok = await Swal.fire({
      icon: "warning",
      title: `Hapus "${d.nama_diagnosa}"?`,
      text: "Daftar produk saran untuk diagnosa ini juga ikut terhapus.",
      showCancelButton: true,
      confirmButtonText: "Hapus",
      cancelButtonText: "Batal",
      confirmButtonColor: "#dc2626",
    });
    if (!ok.isConfirmed) return;
    try {
      const json = await kirim(`/api/diagnosa/${d.id_diagnosa}`, "DELETE");
      await muat();
      Swal.fire({
        icon: "success",
        title: json.message,
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (e) {
      Swal.fire("Gagal", e.message, "error");
    }
  };

  /* ===== Atur produk ===== */
  const bukaAtur = async (d) => {
    setAtur(d);
    setCariProduk("");
    setTerpilih([]);
    try {
      const json = await kirim(`/api/diagnosa/${d.id_diagnosa}/produk`);
      setTerpilih(json.data || []);
    } catch (e) {
      Swal.fire("Gagal", e.message, "error");
    }
  };

  const toggle = (kode) =>
    setTerpilih((prev) =>
      prev.includes(kode) ? prev.filter((k) => k !== kode) : [...prev, kode],
    );

  const simpanProduk = async () => {
    setSimpan(true);
    try {
      const json = await kirim(
        `/api/diagnosa/${atur.id_diagnosa}/produk`,
        "PUT",
        {
          produk: terpilih,
        },
      );
      setAtur(null);
      await muat();
      Swal.fire({
        icon: "success",
        title: json.message,
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (e) {
      Swal.fire("Gagal", e.message, "error");
    } finally {
      setSimpan(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Data Diagnosa
          </h1>
          <p className="text-sm text-slate-500">
            Atur pilihan diagnosa dan produk yang disarankan untuk tiap pilihan.
          </p>
        </div>
        <button
          onClick={() => setForm(FORM_KOSONG)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#050505] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#00B2FF] hover:text-black"
        >
          <Plus size={18} /> Tambah Diagnosa
        </button>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {["Semua", ...KELOMPOK].map((k) => (
            <button
              key={k}
              onClick={() => setFilter(k)}
              className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
                filter === k
                  ? "bg-[#00B2FF] text-slate-900"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {k}
            </button>
          ))}
        </div>
        <label className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari diagnosa..."
            className="w-60 rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#00B2FF]"
          />
        </label>
      </div>

      {/* Tabel */}
      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-bold">No</th>
              <th className="px-4 py-3 font-bold">Nama Diagnosa</th>
              <th className="px-4 py-3 font-bold">Kelompok</th>
              <th className="px-4 py-3 font-bold">Produk Saran</th>
              <th className="px-4 py-3 text-center font-bold">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-slate-500"
                >
                  Memuat data...
                </td>
              </tr>
            ) : tampil.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-slate-500"
                >
                  Belum ada diagnosa. Klik Tambah Diagnosa untuk membuat yang
                  pertama.
                </td>
              </tr>
            ) : (
              tampil.map((d, i) => (
                <tr key={d.id_diagnosa} className="border-t border-slate-100">
                  <td className="px-4 py-3">{i + 1}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {d.nama_diagnosa}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${WARNA[d.kelompok]}`}
                    >
                      {d.kelompok}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {Number(d.jumlah_produk) > 0 ? (
                      `${d.jumlah_produk} produk`
                    ) : (
                      <span className="text-red-500">Belum diatur</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => bukaAtur(d)}
                        title="Atur produk"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#00B2FF]/15 px-3 py-1.5 text-xs font-bold text-[#0077C8] hover:bg-[#00B2FF]/30"
                      >
                        <Package size={14} /> Atur Produk
                      </button>
                      <button
                        onClick={() => setForm(d)}
                        title="Ubah"
                        className="rounded-lg bg-amber-100 p-2 text-amber-700 hover:bg-amber-200"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => hapus(d)}
                        title="Hapus"
                        className="rounded-lg bg-red-100 p-2 text-red-600 hover:bg-red-200"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal tambah / ubah */}
      {form && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <form
            onSubmit={submitForm}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">
                {form.id_diagnosa ? "Ubah Diagnosa" : "Tambah Diagnosa"}
              </h2>
              <button
                type="button"
                onClick={() => setForm(null)}
                aria-label="Tutup"
              >
                <X size={20} />
              </button>
            </div>

            <label className="mt-4 block text-sm font-semibold text-slate-700">
              Nama Diagnosa
              <input
                value={form.nama_diagnosa}
                onChange={(e) =>
                  setForm({ ...form, nama_diagnosa: e.target.value })
                }
                maxLength={100}
                required
                placeholder="Contoh: Bulu Rontok"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#00B2FF]"
              />
            </label>

            <label className="mt-3 block text-sm font-semibold text-slate-700">
              Kelompok
              <select
                value={form.kelompok}
                onChange={(e) => setForm({ ...form, kelompok: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#00B2FF]"
              >
                {KELOMPOK.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </label>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setForm(null)}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={simpan}
                className="rounded-xl bg-[#050505] px-5 py-2 text-sm font-bold text-white hover:bg-[#00B2FF] hover:text-black disabled:opacity-50"
              >
                {simpan ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal atur produk */}
      {atur && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Atur Produk Saran
                </h2>
                <p className="text-sm text-slate-500">
                  Centang produk yang disarankan untuk{" "}
                  <b>{atur.nama_diagnosa}</b>.
                </p>
              </div>
              <button onClick={() => setAtur(null)} aria-label="Tutup">
                <X size={20} />
              </button>
            </div>

            <div className="p-5 pb-3">
              <label className="relative block">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={cariProduk}
                  onChange={(e) => setCariProduk(e.target.value)}
                  placeholder="Cari kode, nama, atau kategori produk..."
                  className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#00B2FF]"
                />
              </label>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto px-5">
              {produkTampil.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  Produk tidak ditemukan.
                </p>
              ) : (
                produkTampil.map((p) => {
                  const aktif = terpilih.includes(p.kode_produk);
                  return (
                    <label
                      key={p.kode_produk}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3 transition ${
                        aktif
                          ? "border-[#00B2FF] bg-[#F2FAFF]"
                          : "border-slate-100 hover:border-slate-200"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={aktif}
                        onChange={() => toggle(p.kode_produk)}
                        className="h-4 w-4 accent-[#00B2FF]"
                      />
                      {p.foto ? (
                        <img
                          src={`${API}/uploads/produk/${p.foto}`}
                          alt=""
                          className="h-10 w-10 rounded-lg object-cover"
                        />
                      ) : (
                        <span className="grid h-10 w-10 place-items-center rounded-lg bg-slate-100">
                          🐾
                        </span>
                      )}
                      <span className="flex-1">
                        <span className="block text-sm font-bold text-slate-900">
                          {p.nama_produk}
                        </span>
                        <span className="block text-xs text-slate-500">
                          {p.kode_produk} {p.kategori && `| ${p.kategori}`} |
                          Stok {p.stok}
                        </span>
                      </span>
                    </label>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 p-5">
              <span className="text-sm font-semibold text-slate-600">
                {terpilih.length} produk dipilih
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setAtur(null)}
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  onClick={simpanProduk}
                  disabled={simpan}
                  className="rounded-xl bg-[#050505] px-5 py-2 text-sm font-bold text-white hover:bg-[#00B2FF] hover:text-black disabled:opacity-50"
                >
                  {simpan ? "Menyimpan..." : "Simpan Produk"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
