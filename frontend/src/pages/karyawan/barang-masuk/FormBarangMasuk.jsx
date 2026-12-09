import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "../../../lib/alert";

const API = "http://localhost:5000";

const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
const barisKosong = {
  produk_id: "",
  harga: "",
  jumlah: "",
  tanggal_expired: "",
};

export default function FormBarangMasuk() {
  const navigate = useNavigate();

  const [produk, setProduk] = useState([]);
  const [tanggal, setTanggal] = useState(
    new Date().toLocaleDateString("sv-SE"),
  );
  const [supplier, setSupplier] = useState("");
  const [items, setItems] = useState([{ ...barisKosong }]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const hariIni = () => new Date().toLocaleDateString("sv-SE");

  useEffect(() => {
    fetch(`${API}/api/produk`)
      .then((res) => res.json())
      .then((json) => setProduk(json.data));
  }, []);

  const ubahBaris = (i, field, value) =>
    setItems(
      items.map((it, idx) => (idx === i ? { ...it, [field]: value } : it)),
    );

  const tambahBaris = () => setItems([...items, { ...barisKosong }]);

  const hapusBaris = (i) => setItems(items.filter((_, idx) => idx !== i));

  const subtotal = (it) => (Number(it.harga) || 0) * (Number(it.jumlah) || 0);
  const totalAkhir = items.reduce((sum, it) => sum + subtotal(it), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API}/api/barang-masuk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tanggal, supplier, items }),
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

  const input =
    "w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400";

  return (
    <div className="p-6 max-w-5xl">
      <h1 className="text-2xl font-bold mb-4">Tambah Barang Masuk</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow p-6 space-y-5"
      >
        {error && <p className="text-red-600 text-sm">{error}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Tanggal</label>
            <input
              type="date"
              className={input}
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Supplier</label>
            <input
              className={input}
              placeholder="Nama supplier"
              maxLength={100}
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2">Produk</th>
                <th className="p-2">Harga Beli</th>
                <th className="p-2">Jumlah</th>
                <th className="p-2">Expired</th>
                <th className="p-2">Subtotal</th>
                <th className="p-2"></th>
              </tr>
            </thead>
            <tbody>
              {items.map((it, i) => (
                <tr key={i} className="border-t">
                  <td className="p-2 min-w-48">
                    <select
                      className={input}
                      value={it.produk_id}
                      onChange={(e) =>
                        ubahBaris(i, "produk_id", e.target.value)
                      }
                      required
                    >
                      <option value="">Pilih produk</option>
                      {produk.map((p) => (
                        <option key={p.kode_produk} value={p.kode_produk}>
                          {p.kode_produk} - {p.nama_produk}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      min="0"
                      className={input}
                      value={it.harga}
                      onChange={(e) => ubahBaris(i, "harga", e.target.value)}
                      required
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      min="1"
                      className={input}
                      value={it.jumlah}
                      onChange={(e) => ubahBaris(i, "jumlah", e.target.value)}
                      required
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="date"
                      className={`${input} ${
                        it.tanggal_expired && it.tanggal_expired < hariIni()
                          ? "border-red-500"
                          : ""
                      }`}
                      value={it.tanggal_expired}
                      onChange={(e) =>
                        ubahBaris(i, "tanggal_expired", e.target.value)
                      }
                    />
                    {it.tanggal_expired && it.tanggal_expired < hariIni() && (
                      <p className="mt-1 text-xs text-red-600">
                        Sudah expired, tidak masuk stok
                      </p>
                    )}
                  </td>
                  <td className="p-2">
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => hapusBaris(i)}
                        className="px-3 py-1 bg-red-500 text-white rounded"
                      >
                        Hapus
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={tambahBaris}
            className="px-4 py-2 rounded-lg bg-gray-200"
          >
            + Tambah Produk
          </button>
          <p className="font-bold">Total: {rupiah(totalAkhir)}</p>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Link
            to="/karyawan/barang-masuk"
            className="px-4 py-2 rounded-lg bg-gray-200"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-yellow-400 font-semibold disabled:opacity-50"
          >
            {loading ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </form>
    </div>
  );
}
