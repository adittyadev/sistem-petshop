import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "../../../lib/alert";

const API = "http://localhost:5000";

const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
const hariIni = () => new Date().toLocaleDateString("sv-SE");
const barisKosong = {
  produk_id: "",
  harga: "",
  jumlah: "",
  tanggal_expired: "",
};

const kelasInput =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/25 disabled:bg-slate-100";

function Label({ htmlFor, wajib, children }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 block text-sm font-semibold text-slate-700"
    >
      {children}
      {wajib && <span className="ml-0.5 text-red-500">*</span>}
    </label>
  );
}

export default function FormBarangMasuk() {
  const navigate = useNavigate();

  const [produk, setProduk] = useState([]);
  const [tanggal, setTanggal] = useState(hariIni());
  const [supplier, setSupplier] = useState("");
  const [items, setItems] = useState([{ ...barisKosong }]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [memuat, setMemuat] = useState(true);

  useEffect(() => {
    fetch(`${API}/api/produk`)
      .then((res) => res.json())
      .then((json) => setProduk(json.data || []))
      .catch(() =>
        setError(
          "Gagal memuat daftar produk. Pastikan backend sudah berjalan.",
        ),
      )
      .finally(() => setMemuat(false));
  }, []);

  const ubahBaris = (i, field, value) =>
    setItems((prev) =>
      prev.map((it, idx) => (idx === i ? { ...it, [field]: value } : it)),
    );

  const tambahBaris = () => setItems((prev) => [...prev, { ...barisKosong }]);

  const hapusBaris = (i) =>
    setItems((prev) => prev.filter((_, idx) => idx !== i));

  const subtotal = (it) => (Number(it.harga) || 0) * (Number(it.jumlah) || 0);
  const totalAkhir = items.reduce((sum, it) => sum + subtotal(it), 0);
  const totalJumlah = items.reduce(
    (sum, it) => sum + (Number(it.jumlah) || 0),
    0,
  );

  // Produk yang dipilih lebih dari satu kali
  const hitungProduk = items.reduce((acc, it) => {
    if (it.produk_id) acc[it.produk_id] = (acc[it.produk_id] || 0) + 1;
    return acc;
  }, {});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API}/api/barang-masuk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tanggal, supplier: supplier.trim(), items }),
      });
      const json = await res.json();

      if (!json.success) return setError(json.message);
      toast(json.message);
      navigate("/karyawan/barang-masuk");
    } catch (err) {
      console.error(err);
      setError("Gagal menghubungi server. Pastikan backend sudah berjalan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Tambah Barang Masuk
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Catat barang yang diterima dari supplier. Kolom bertanda * wajib
          diisi.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="w-full rounded-xl bg-white shadow-sm ring-1 ring-slate-200"
      >
        {error && (
          <div
            role="alert"
            className="mx-6 mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700 lg:mx-8"
          >
            {error}
          </div>
        )}

        {/* Informasi transaksi */}
        <div className="grid gap-5 p-6 md:grid-cols-2 lg:p-8">
          <div>
            <Label htmlFor="tanggal" wajib>
              Tanggal masuk
            </Label>
            <input
              id="tanggal"
              type="date"
              className={kelasInput}
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="supplier">Supplier</Label>
            <input
              id="supplier"
              className={kelasInput}
              placeholder="Nama supplier"
              maxLength={100}
              autoComplete="off"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
            />
          </div>
        </div>

        {/* Daftar produk */}
        <div className="border-t border-slate-200 px-6 py-6 lg:px-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Daftar produk
            </h2>
            <button
              type="button"
              onClick={tambahBaris}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-yellow-400/25"
            >
              <Plus size={16} />
              Tambah produk
            </button>
          </div>

          <div className="overflow-x-auto rounded-lg ring-1 ring-slate-200">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="w-[30%] px-3 py-2.5 font-semibold">
                    Produk <span className="text-red-500">*</span>
                  </th>
                  <th className="w-[16%] px-3 py-2.5 font-semibold">
                    Harga beli <span className="text-red-500">*</span>
                  </th>
                  <th className="w-[10%] px-3 py-2.5 font-semibold">
                    Jumlah <span className="text-red-500">*</span>
                  </th>
                  <th className="w-[18%] px-3 py-2.5 font-semibold">
                    Tanggal expired
                  </th>
                  <th className="w-[16%] px-3 py-2.5 text-right font-semibold">
                    Subtotal
                  </th>
                  <th className="w-[10%] px-3 py-2.5">
                    <span className="sr-only">Aksi</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((it, i) => {
                  const expired =
                    it.tanggal_expired && it.tanggal_expired < hariIni();
                  const ganda = it.produk_id && hitungProduk[it.produk_id] > 1;

                  return (
                    <tr key={i} className="align-top">
                      <td className="px-3 py-3">
                        <select
                          aria-label={`Produk baris ${i + 1}`}
                          className={kelasInput}
                          value={it.produk_id}
                          onChange={(e) =>
                            ubahBaris(i, "produk_id", e.target.value)
                          }
                          disabled={memuat}
                          required
                        >
                          <option value="">
                            {memuat ? "Memuat produk..." : "Pilih produk"}
                          </option>
                          {produk.map((p) => (
                            <option key={p.kode_produk} value={p.kode_produk}>
                              {p.kode_produk} - {p.nama_produk}
                            </option>
                          ))}
                        </select>
                        {ganda && (
                          <p className="mt-1 text-xs text-amber-600">
                            Produk ini dipilih lebih dari sekali
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <input
                          aria-label={`Harga beli baris ${i + 1}`}
                          type="number"
                          inputMode="numeric"
                          min="0"
                          placeholder="0"
                          className={kelasInput}
                          value={it.harga}
                          onChange={(e) =>
                            ubahBaris(i, "harga", e.target.value)
                          }
                          required
                        />
                      </td>
                      <td className="px-3 py-3">
                        <input
                          aria-label={`Jumlah baris ${i + 1}`}
                          type="number"
                          inputMode="numeric"
                          min="1"
                          placeholder="0"
                          className={kelasInput}
                          value={it.jumlah}
                          onChange={(e) =>
                            ubahBaris(i, "jumlah", e.target.value)
                          }
                          required
                        />
                      </td>
                      <td className="px-3 py-3">
                        <input
                          aria-label={`Tanggal expired baris ${i + 1}`}
                          type="date"
                          className={`${kelasInput} ${
                            expired
                              ? "!border-red-500 focus:!ring-red-500/20"
                              : ""
                          }`}
                          value={it.tanggal_expired}
                          onChange={(e) =>
                            ubahBaris(i, "tanggal_expired", e.target.value)
                          }
                        />
                        {expired && (
                          <p className="mt-1 text-xs font-medium text-red-600">
                            Sudah expired, tidak masuk stok
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <p className="py-2.5 font-semibold text-slate-900">
                          {rupiah(subtotal(it))}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-right">
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => hapusBaris(i)}
                            aria-label={`Hapus baris ${i + 1}`}
                            className="inline-grid h-10 w-10 place-items-center rounded-lg text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-500/20"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Ringkasan */}
          <div className="mt-4 flex flex-col items-end gap-1">
            <p className="text-sm text-slate-500">
              {items.length} produk, {totalJumlah.toLocaleString("id-ID")} item
            </p>
            <p className="text-lg font-bold text-slate-900">
              Total: {rupiah(totalAkhir)}
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-200 px-6 py-4 sm:flex-row sm:justify-end lg:px-8">
          <Link
            to="/karyawan/barang-masuk"
            className="rounded-lg bg-slate-100 px-5 py-2.5 text-center font-semibold text-slate-700 transition hover:bg-slate-200"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={loading || memuat}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-yellow-400 px-5 py-2.5 font-semibold text-slate-900 transition hover:bg-yellow-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-yellow-400/40 disabled:opacity-50"
          >
            {loading && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            )}
            {loading ? "Menyimpan..." : "Simpan barang masuk"}
          </button>
        </div>
      </form>
    </div>
  );
}
