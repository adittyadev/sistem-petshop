import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const API = "http://localhost:5000";
const QRIS_SRC = "/qr.jpeg";

const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
const barisKosong = { produk_id: "", jumlah: "" };

export default function FormTransaksi() {
  const navigate = useNavigate();

  const [produk, setProduk] = useState([]);
  const [pelanggan, setPelanggan] = useState([]);
  const [pelangganId, setPelangganId] = useState("");
  const [modalPelanggan, setModalPelanggan] = useState(false);
  const [cari, setCari] = useState("");
  const [produkIndex, setProdukIndex] = useState(null); // baris yang sedang memilih produk (null = modal tertutup)
  const [kataProduk, setKataProduk] = useState("");
  const [metode, setMetode] = useState("Cash");
  const [modalQris, setModalQris] = useState(false);
  const [bayar, setBayar] = useState("");
  const [items, setItems] = useState([{ ...barisKosong }]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [qrisTotal, setQrisTotal] = useState(null);

  useEffect(() => {
    fetch(`${API}/api/produk`)
      .then((res) => res.json())
      .then((json) => setProduk(json.data));
    fetch(`${API}/api/pelanggan`)
      .then((res) => res.json())
      .then((json) => setPelanggan(json.data));
  }, []);

  // Tutup modal dengan tombol Esc
  useEffect(() => {
    if (!modalPelanggan && produkIndex === null && !modalQris) return;
    const tutupEsc = (e) => {
      if (e.key !== "Escape" || loading) return;
      setModalPelanggan(false);
      setProdukIndex(null);
      setModalQris(false);
    };
    window.addEventListener("keydown", tutupEsc);
    return () => window.removeEventListener("keydown", tutupEsc);
  }, [modalPelanggan, produkIndex, modalQris, loading]);

  const cariProduk = (kode) => produk.find((p) => p.kode_produk === kode);

  /* ---------- Pelanggan ---------- */
  const pelangganDipilih = pelanggan.find(
    (p) => String(p.idpelanggan) === String(pelangganId),
  );

  const pelangganTersaring = pelanggan.filter((p) => {
    const kata = cari.toLowerCase();
    return (
      (p.namapelanggan || "").toLowerCase().includes(kata) ||
      (p.no_hp || "").includes(kata)
    );
  });

  const bukaModalPelanggan = () => {
    setCari("");
    setModalPelanggan(true);
  };

  const pilihPelanggan = (id) => {
    setPelangganId(id);
    setModalPelanggan(false);
  };

  /* ---------- Produk ---------- */
  const produkTersaring = produk.filter((p) => {
    const kata = kataProduk.toLowerCase();
    return (
      (p.nama_produk || "").toLowerCase().includes(kata) ||
      (p.kode_produk || "").toLowerCase().includes(kata) ||
      (p.kategori || "").toLowerCase().includes(kata)
    );
  });

  const bukaModalProduk = (i) => {
    setKataProduk("");
    setProdukIndex(i);
  };

  const ubahBaris = (i, field, value) =>
    setItems(
      items.map((it, idx) => (idx === i ? { ...it, [field]: value } : it)),
    );

  const pilihProduk = (kode) => {
    ubahBaris(produkIndex, "produk_id", kode);
    setProdukIndex(null);
  };

  // Produk yang sudah dipilih di baris lain tidak bisa dipilih lagi
  const sudahDipilihDiBarisLain = (kode) =>
    items.some((it, idx) => idx !== produkIndex && it.produk_id === kode);

  /* ---------- Total ---------- */
  const subtotal = (it) =>
    (cariProduk(it.produk_id)?.harga || 0) * (Number(it.jumlah) || 0);

  const totalBelanja = items.reduce((sum, it) => sum + subtotal(it), 0);
  const jumlahItem = items.reduce(
    (sum, it) => sum + (Number(it.jumlah) || 0),
    0,
  );
  const kembalian = Math.max((Number(bayar) || 0) - totalBelanja, 0);

  /* ---------- QRIS ---------- */
  // Konfirmasi batal otomatis jika total berubah setelah dikonfirmasi
  const qrisOk = totalBelanja > 0 && qrisTotal === totalBelanja;

  const pilihMetode = (m) => {
    setMetode(m);
    setQrisTotal(null);
    if (m === "QRIS") setModalQris(true);
  };

  const konfirmasiQris = () => {
    setQrisTotal(totalBelanja);
    setModalQris(false);
  };

  /* ---------- Simpan ---------- */
  const simpan = async () => {
    setError("");

    if (items.some((it) => !it.produk_id)) {
      return setError("Pilih produk pada setiap baris");
    }

    setLoading(true);
    try {
      const res = await fetch(`${API}/api/transaksi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pelanggan_id: pelangganId,
          metode_pembayaran: metode,
          bayar: metode === "QRIS" ? totalBelanja : bayar,
          items,
        }),
      });
      const json = await res.json();

      if (!json.success) {
        return setError(json.message || "Transaksi gagal disimpan");
      }

      const kode = json.kode;
      if (!kode) {
        return setError("Kode transaksi tidak ditemukan");
      }

      // Pindah ke halaman transaksi sambil membawa kode struk
      navigate("/karyawan/transaksi", {
        state: { kodeStruk: kode },
      });
    } catch (err) {
      console.error(err);
      setError("Gagal menghubungi server. Pastikan backend sudah berjalan.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // QRIS belum dikonfirmasi: tampilkan modal dulu
    if (metode === "QRIS" && !qrisOk) return setModalQris(true);
    simpan();
  };

  const input =
    "w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400";

  return (
    <div className="p-6 w-full">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Transaksi Baru</h1>
          <p className="text-sm text-gray-500">
            Pilih pelanggan dan produk, lalu selesaikan pembayaran.
          </p>
        </div>
        <Link
          to="/karyawan/transaksi"
          className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-300"
        >
          &larr; Kembali
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3"
      >
        {/* Kolom kiri: pelanggan + produk */}
        <div className="space-y-6 lg:col-span-2">
          {error && (
            <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {/* Pelanggan */}
          <div className="rounded-xl bg-white p-6 shadow">
            <h2 className="mb-4 text-lg font-semibold">Data Pelanggan</h2>
            <div className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2">
              <div className="min-w-0">
                {pelangganDipilih ? (
                  <>
                    <p className="truncate font-semibold">
                      {pelangganDipilih.namapelanggan}
                    </p>
                    <p className="text-xs text-gray-500">
                      {pelangganDipilih.no_hp || "-"}
                    </p>
                  </>
                ) : (
                  <p className="text-gray-500">Umum (tanpa pelanggan)</p>
                )}
              </div>

              <div className="flex shrink-0 gap-2">
                {pelangganDipilih && (
                  <button
                    type="button"
                    onClick={() => setPelangganId("")}
                    className="rounded-lg bg-gray-200 px-3 py-1 text-sm"
                  >
                    Hapus
                  </button>
                )}
                <button
                  type="button"
                  onClick={bukaModalPelanggan}
                  className="rounded-lg bg-blue-500 px-3 py-1 text-sm text-white"
                >
                  {pelangganDipilih ? "Ganti" : "Pilih Pelanggan"}
                </button>
              </div>
            </div>
          </div>

          {/* Daftar produk */}
          <div className="rounded-xl bg-white p-6 shadow">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Daftar Produk</h2>
              <button
                type="button"
                onClick={() => setItems([...items, { ...barisKosong }])}
                className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-300"
              >
                + Tambah Produk
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2">Produk</th>
                    <th className="p-2">Harga</th>
                    <th className="p-2">Jumlah</th>
                    <th className="p-2">Subtotal</th>
                    <th className="p-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((it, i) => {
                    const p = cariProduk(it.produk_id);

                    return (
                      <tr key={i} className="border-t">
                        <td className="p-2 min-w-56">
                          <button
                            type="button"
                            onClick={() => bukaModalProduk(i)}
                            className="flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left hover:bg-gray-50"
                          >
                            {p ? (
                              <span className="min-w-0">
                                <span className="block truncate font-medium">
                                  {p.nama_produk}
                                </span>
                                <span className="block text-xs text-gray-500">
                                  {p.kode_produk} &bull; stok {p.stok}
                                </span>
                              </span>
                            ) : (
                              <span className="text-gray-400">
                                Pilih produk
                              </span>
                            )}
                            <span className="shrink-0 text-gray-400">
                              &#9662;
                            </span>
                          </button>
                        </td>
                        <td className="p-2 whitespace-nowrap">
                          {rupiah(p?.harga)}
                        </td>
                        <td className="p-2 w-28">
                          <input
                            type="number"
                            min="1"
                            max={p?.stok || undefined}
                            className={input}
                            value={it.jumlah}
                            onChange={(e) =>
                              ubahBaris(i, "jumlah", e.target.value)
                            }
                            required
                          />
                        </td>
                        <td className="p-2 whitespace-nowrap">
                          {rupiah(subtotal(it))}
                        </td>
                        <td className="p-2">
                          {items.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setItems(items.filter((_, idx) => idx !== i))
                              }
                              className="rounded bg-red-500 px-3 py-1 text-white"
                            >
                              Hapus
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Kolom kanan: pembayaran */}
        <div className="rounded-xl bg-white p-6 shadow lg:sticky lg:top-6">
          <h2 className="mb-4 text-lg font-semibold">Pembayaran</h2>

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">
                Metode Pembayaran
              </label>
              <select
                className={input}
                value={metode}
                onChange={(e) => pilihMetode(e.target.value)}
              >
                <option value="Cash">Cash</option>
                <option value="QRIS">QRIS</option>
              </select>
            </div>

            {metode === "Cash" && (
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Uang Bayar
                </label>
                <input
                  type="number"
                  min="0"
                  className={input}
                  value={bayar}
                  onChange={(e) => setBayar(e.target.value)}
                  required
                />
              </div>
            )}

            {metode === "QRIS" && (
              <div className="space-y-2">
                {qrisOk && (
                  <p className="text-sm font-semibold text-green-600">
                    ✓ Pembayaran QRIS dikonfirmasi
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => setModalQris(true)}
                  className="w-full rounded-lg bg-gray-200 px-4 py-2 font-medium hover:bg-gray-300"
                >
                  {qrisOk ? "Lihat QRIS" : "Tampilkan QRIS"}
                </button>
              </div>
            )}
          </div>

          <div className="mt-5 space-y-1 border-t pt-4">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Jumlah barang</span>
              <span>{jumlahItem}</span>
            </div>
            <div className="flex items-end justify-between">
              <span className="text-sm text-gray-500">Total</span>
              <span className="text-2xl font-bold">{rupiah(totalBelanja)}</span>
            </div>
            {metode === "Cash" && (
              <div className="flex justify-between text-sm text-gray-600">
                <span>Kembalian</span>
                <span>{rupiah(kembalian)}</span>
              </div>
            )}
          </div>

          <div className="mt-6 flex gap-2">
            <Link
              to="/karyawan/transaksi"
              className="rounded-lg bg-gray-200 px-4 py-2 text-center font-medium hover:bg-gray-300"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-lg bg-yellow-400 px-4 py-2 font-semibold hover:bg-yellow-500 disabled:opacity-50"
            >
              {loading ? "Menyimpan..." : "Simpan Transaksi"}
            </button>
          </div>
        </div>
      </form>

      {/* Modal QRIS */}
      {modalQris && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setModalQris(false)}
        >
          <div
            className="w-full max-w-sm rounded-xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b p-4">
              <h2 className="text-lg font-bold">Pembayaran QRIS</h2>
              <button
                type="button"
                onClick={() => setModalQris(false)}
                className="px-2 text-2xl leading-none text-gray-500 hover:text-black"
              >
                &times;
              </button>
            </div>

            <div className="p-4 text-center">
              <p className="text-sm text-gray-500">Total pembayaran</p>
              <p className="text-2xl font-bold">{rupiah(totalBelanja)}</p>

              <img
                src={QRIS_SRC}
                alt="QRIS BigBoss Petshop"
                className="mx-auto mt-4 max-h-72 w-auto rounded-lg border object-contain"
              />

              <p className="mt-4 text-sm text-gray-600">
                Minta pelanggan scan QRIS di atas, lalu lihat bukti transfer di
                HP pelanggan. Klik Konfirmasi jika pembayaran sudah masuk.
              </p>
            </div>

            <div className="flex justify-end gap-2 border-t p-4">
              <button
                type="button"
                onClick={() => setModalQris(false)}
                className="rounded-lg bg-gray-200 px-4 py-2"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={konfirmasiQris}
                disabled={totalBelanja <= 0}
                className="rounded-lg bg-green-500 px-4 py-2 font-semibold text-white disabled:opacity-50"
              >
                Konfirmasi Pembayaran
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal pilih pelanggan */}
      {modalPelanggan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setModalPelanggan(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b p-4">
              <h2 className="text-lg font-bold">Pilih Pelanggan</h2>
              <button
                type="button"
                onClick={() => setModalPelanggan(false)}
                className="px-2 text-2xl leading-none text-gray-500 hover:text-black"
              >
                &times;
              </button>
            </div>

            <div className="p-4 pb-2">
              <input
                autoFocus
                className={input}
                placeholder="Cari nama atau no. HP..."
                value={cari}
                onChange={(e) => setCari(e.target.value)}
              />
            </div>

            <div className="max-h-80 overflow-y-auto px-4 pb-4">
              <button
                type="button"
                onClick={() => pilihPelanggan("")}
                className="mb-2 flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left hover:bg-gray-50"
              >
                <span className="text-gray-600">Umum (tanpa pelanggan)</span>
                {pelangganId === "" && (
                  <span className="text-sm text-green-600">Dipilih</span>
                )}
              </button>

              {pelangganTersaring.length === 0 ? (
                <p className="py-6 text-center text-gray-500">
                  Pelanggan tidak ditemukan
                </p>
              ) : (
                pelangganTersaring.map((p) => (
                  <div
                    key={p.idpelanggan}
                    className="mb-2 flex items-center gap-3 rounded-lg border px-3 py-2"
                  >
                    {p.foto ? (
                      <img
                        src={`${API}/uploads/pelanggan/${p.foto}`}
                        alt={p.namapelanggan}
                        className="h-10 w-10 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <div className="h-10 w-10 shrink-0 rounded-full bg-gray-200" />
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">
                        {p.namapelanggan}
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {p.no_hp || "-"} &bull; {p.alamat || "-"}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => pilihPelanggan(p.idpelanggan)}
                      className="shrink-0 rounded-lg bg-yellow-400 px-3 py-1 text-sm font-semibold hover:bg-yellow-500"
                    >
                      Pilih
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal pilih produk */}
      {produkIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setProdukIndex(null)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b p-4">
              <h2 className="text-lg font-bold">Pilih Produk</h2>
              <button
                type="button"
                onClick={() => setProdukIndex(null)}
                className="px-2 text-2xl leading-none text-gray-500 hover:text-black"
              >
                &times;
              </button>
            </div>

            <div className="p-4 pb-2">
              <input
                autoFocus
                className={input}
                placeholder="Cari nama, kode, atau kategori..."
                value={kataProduk}
                onChange={(e) => setKataProduk(e.target.value)}
              />
            </div>

            <div className="flex-1 overflow-y-auto px-4 pb-4">
              {produkTersaring.length === 0 ? (
                <p className="py-8 text-center text-gray-500">
                  Produk tidak ditemukan
                </p>
              ) : (
                produkTersaring.map((p) => {
                  const habis = p.stok <= 0;
                  const dipakai = sudahDipilihDiBarisLain(p.kode_produk);
                  const nonaktif = habis || dipakai;
                  const aktif = items[produkIndex]?.produk_id === p.kode_produk;

                  return (
                    <button
                      key={p.kode_produk}
                      type="button"
                      disabled={nonaktif}
                      onClick={() => pilihProduk(p.kode_produk)}
                      className={`mb-2 flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left ${
                        nonaktif
                          ? "cursor-not-allowed bg-gray-50 opacity-50"
                          : "hover:bg-yellow-50"
                      } ${aktif ? "border-yellow-400 bg-yellow-50" : ""}`}
                    >
                      {p.foto ? (
                        <img
                          src={`${API}/uploads/produk/${p.foto}`}
                          alt={p.nama_produk}
                          className="h-12 w-12 shrink-0 rounded object-cover"
                        />
                      ) : (
                        <div className="h-12 w-12 shrink-0 rounded bg-gray-200" />
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">
                          {p.nama_produk}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                          {p.kode_produk} &bull; {p.kategori || "-"}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="font-semibold">{rupiah(p.harga)}</p>
                        <p
                          className={`text-xs ${habis ? "text-red-500" : "text-gray-500"}`}
                        >
                          {habis
                            ? "Stok habis"
                            : dipakai
                              ? "Sudah dipilih"
                              : `Stok ${p.stok}`}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
