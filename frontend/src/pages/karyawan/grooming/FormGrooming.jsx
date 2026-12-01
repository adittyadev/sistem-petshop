import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const API = "http://localhost:5000";

const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");

export default function FormGrooming() {
  const navigate = useNavigate();

  const [layanan, setLayanan] = useState([]);
  const [pelanggan, setPelanggan] = useState([]);
  const [pelangganId, setPelangganId] = useState("");
  const [modalPelanggan, setModalPelanggan] = useState(false);
  const [cari, setCari] = useState("");
  const [modalLayanan, setModalLayanan] = useState(false);
  const [kataLayanan, setKataLayanan] = useState("");
  const [layananIds, setLayananIds] = useState([]);
  const [tanggal, setTanggal] = useState(
    new Date().toLocaleDateString("sv-SE"),
  );
  const [metode, setMetode] = useState("Cash");
  const [bayar, setBayar] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API}/api/layanan`)
      .then((res) => res.json())
      .then((json) => setLayanan(json.data));
    fetch(`${API}/api/pelanggan`)
      .then((res) => res.json())
      .then((json) => setPelanggan(json.data));
  }, []);

  // Tutup modal dengan tombol Esc
  useEffect(() => {
    if (!modalPelanggan && !modalLayanan) return;
    const tutupEsc = (e) => {
      if (e.key !== "Escape") return;
      setModalPelanggan(false);
      setModalLayanan(false);
    };
    window.addEventListener("keydown", tutupEsc);
    return () => window.removeEventListener("keydown", tutupEsc);
  }, [modalPelanggan, modalLayanan]);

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

  const pilihPelanggan = (id) => {
    setPelangganId(id);
    setModalPelanggan(false);
  };

  /* ---------- Layanan ---------- */
  const layananDipilih = layananIds
    .map((id) => layanan.find((l) => l.id_layanan === id))
    .filter(Boolean);

  const layananTersaring = layanan.filter((l) =>
    (l.nama_layanan || "").toLowerCase().includes(kataLayanan.toLowerCase()),
  );

  const tambahLayanan = (id) => {
    setLayananIds([...layananIds, id]);
    setModalLayanan(false);
  };

  const hapusLayanan = (id) =>
    setLayananIds(layananIds.filter((x) => x !== id));

  /* ---------- Total ---------- */
  const total = layananDipilih.reduce((sum, l) => sum + (l.harga || 0), 0);
  const kembalian = Math.max((Number(bayar) || 0) - total, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (layananIds.length === 0) return setError("Pilih minimal satu layanan");

    setLoading(true);
    try {
      const res = await fetch(`${API}/api/grooming`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pelanggan_id: pelangganId,
          tanggal,
          metode_pembayaran: metode,
          bayar,
          layanan_ids: layananIds,
        }),
      });
      const json = await res.json();

      if (!json.success) return setError(json.message);
      navigate(`/karyawan/grooming/${json.kode}`);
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
    <div className="p-6 max-w-3xl">
      <h1 className="text-2xl font-bold mb-4">Grooming Baru</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow p-6 space-y-5"
      >
        {error && <p className="text-red-600 text-sm">{error}</p>}

        {/* Pelanggan */}
        <div>
          <label className="block text-sm font-medium mb-1">Pelanggan</label>
          <div className="flex items-center justify-between gap-3 border rounded-lg px-3 py-2">
            <div className="min-w-0">
              {pelangganDipilih ? (
                <>
                  <p className="font-semibold truncate">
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
                  className="px-3 py-1 rounded-lg bg-gray-200 text-sm"
                >
                  Hapus
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setCari("");
                  setModalPelanggan(true);
                }}
                className="px-3 py-1 rounded-lg bg-blue-500 text-white text-sm"
              >
                {pelangganDipilih ? "Ganti" : "Pilih Pelanggan"}
              </button>
            </div>
          </div>
        </div>

        {/* Tanggal */}
        <div>
          <label className="block text-sm font-medium mb-1">
            Tanggal Grooming
          </label>
          <input
            type="date"
            className={input}
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
            required
          />
        </div>

        {/* Layanan */}
        <div>
          <label className="block text-sm font-medium mb-1">Layanan</label>

          {layananDipilih.length === 0 ? (
            <p className="text-sm text-gray-500 mb-2">
              Belum ada layanan dipilih
            </p>
          ) : (
            <div className="mb-2 divide-y rounded-lg border">
              {layananDipilih.map((l) => (
                <div
                  key={l.id_layanan}
                  className="flex items-center justify-between gap-3 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{l.nama_layanan}</p>
                    <p className="text-sm text-gray-500">{rupiah(l.harga)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => hapusLayanan(l.id_layanan)}
                    className="shrink-0 px-3 py-1 bg-red-500 text-white rounded text-sm"
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setKataLayanan("");
              setModalLayanan(true);
            }}
            className="px-4 py-2 rounded-lg bg-gray-200"
          >
            + Tambah Layanan
          </button>
        </div>

        {/* Pembayaran */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t pt-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Metode Pembayaran
            </label>
            <select
              className={input}
              value={metode}
              onChange={(e) => setMetode(e.target.value)}
            >
              <option value="Cash">Cash</option>
              <option value="QRIS">QRIS</option>
            </select>
          </div>

          {metode === "Cash" && (
            <div>
              <label className="block text-sm font-medium mb-1">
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

          <div className="text-right md:col-start-3">
            <p className="text-sm text-gray-500">Total</p>
            <p className="text-xl font-bold">{rupiah(total)}</p>
            {metode === "Cash" && (
              <p className="text-sm text-gray-600">
                Kembalian: {rupiah(kembalian)}
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Link
            to="/karyawan/grooming"
            className="px-4 py-2 rounded-lg bg-gray-200"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-yellow-400 font-semibold disabled:opacity-50"
          >
            {loading ? "Menyimpan..." : "Simpan Grooming"}
          </button>
        </div>
      </form>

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

      {/* Modal pilih layanan */}
      {modalLayanan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setModalLayanan(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b p-4">
              <h2 className="text-lg font-bold">Pilih Layanan</h2>
              <button
                type="button"
                onClick={() => setModalLayanan(false)}
                className="px-2 text-2xl leading-none text-gray-500 hover:text-black"
              >
                &times;
              </button>
            </div>

            <div className="p-4 pb-2">
              <input
                autoFocus
                className={input}
                placeholder="Cari layanan..."
                value={kataLayanan}
                onChange={(e) => setKataLayanan(e.target.value)}
              />
            </div>

            <div className="max-h-80 overflow-y-auto px-4 pb-4">
              {layananTersaring.length === 0 ? (
                <p className="py-6 text-center text-gray-500">
                  Layanan tidak ditemukan
                </p>
              ) : (
                layananTersaring.map((l) => {
                  const sudah = layananIds.includes(l.id_layanan);

                  return (
                    <button
                      key={l.id_layanan}
                      type="button"
                      disabled={sudah}
                      onClick={() => tambahLayanan(l.id_layanan)}
                      className={`mb-2 flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left ${
                        sudah
                          ? "cursor-not-allowed bg-gray-50 opacity-50"
                          : "hover:bg-yellow-50"
                      }`}
                    >
                      <span className="min-w-0 truncate font-medium">
                        {l.nama_layanan}
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="block font-semibold">
                          {rupiah(l.harga)}
                        </span>
                        {sudah && (
                          <span className="block text-xs text-gray-500">
                            Sudah dipilih
                          </span>
                        )}
                      </span>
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
