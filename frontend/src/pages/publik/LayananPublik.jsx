import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Plus, Search, X } from "lucide-react";
import PublikLayout from "../../components/publik/PublikLayout";
import { API, rupiah, waLink } from "../../lib/publik";
import "../../components/publik/layananPublik.css";

// Dipakai bila layanan belum punya kolom deskripsi di database
const TEKS_UMUM =
  "Booking online dari rumah, datang sesuai jadwal, dan anabulmu langsung ditangani tanpa antre.";

export default function LayananPublik() {
  const [layanan, setLayanan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [percobaan, setPercobaan] = useState(0);
  const [terbuka, setTerbuka] = useState(null);
  const [kata, setKata] = useState("");

  useEffect(() => {
    document.title = "Layanan | BigBoss Petshop";
  }, []);

  useEffect(() => {
    let batal = false;

    fetch(`${API}/api/layanan`)
      .then((r) => r.json())
      .then((json) => {
        if (batal) return;
        if (!json.success) throw new Error(json.message);
        setLayanan(json.data);
        setTerbuka(json.data[0]?.id_layanan ?? null); // baris pertama langsung terbuka
        setError("");
      })
      .catch(() => {
        if (!batal) setError("Gagal memuat layanan. Coba lagi sebentar lagi.");
      })
      .finally(() => {
        if (!batal) setLoading(false);
      });

    return () => {
      batal = true;
    };
  }, [percobaan]);

  const muatUlang = () => {
    setLoading(true);
    setPercobaan((n) => n + 1);
  };

  const tampil = useMemo(() => {
    const q = kata.trim().toLowerCase();
    if (!q) return layanan;
    return layanan.filter((l) =>
      `${l.nama_layanan} ${l.deskripsi ?? ""}`.toLowerCase().includes(q),
    );
  }, [layanan, kata]);

  // Jika baris yang terbuka tersaring keluar, buka hasil pertama
  const idBuka = tampil.some((l) => l.id_layanan === terbuka)
    ? terbuka
    : (tampil[0]?.id_layanan ?? null);

  return (
    <PublikLayout>
      <section className="ly">
        <div className="ly-isi-halaman">
          <header className="ly-kepala-halaman">
            <h1>
              Grooming lengkap
              <br />& penuh kasih
            </h1>
            <p>
              Pilih perawatan yang sesuai untuk kucing atau anjing kesayanganmu.
            </p>
          </header>

          {error ? (
            <div className="ly-status">
              <p className="galat">{error}</p>
              <button type="button" onClick={muatUlang}>
                Coba lagi
              </button>
            </div>
          ) : loading ? (
            <ul className="ly-daftar" aria-busy="true">
              {Array.from({ length: 4 }).map((_, i) => (
                <li key={i} className="ly-rangka" />
              ))}
            </ul>
          ) : layanan.length === 0 ? (
            <div className="ly-status">
              <p>Daftar layanan akan segera tersedia.</p>
            </div>
          ) : (
            <>
              <div className="ly-cari">
                <Search className="ly-cari-ikon" size={20} aria-hidden="true" />
                <input
                  type="search"
                  value={kata}
                  onChange={(e) => setKata(e.target.value)}
                  placeholder="Cari layanan, mis. mandi, potong kuku…"
                  aria-label="Cari layanan"
                  autoComplete="off"
                />
                {kata && (
                  <button
                    type="button"
                    className="ly-cari-hapus"
                    onClick={() => setKata("")}
                    aria-label="Hapus pencarian"
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                )}
              </div>
              <p className="ly-cari-info" role="status" aria-live="polite">
                {kata.trim() && `${tampil.length} layanan ditemukan`}
              </p>

              {tampil.length === 0 ? (
                <div className="ly-status">
                  <p>Tidak ada layanan untuk “{kata.trim()}”.</p>
                  <button type="button" onClick={() => setKata("")}>
                    Hapus pencarian
                  </button>
                </div>
              ) : (
                <ul className="ly-daftar">
                  {tampil.map((l, i) => {
                    const buka = idBuka === l.id_layanan;
                    const idIsi = `ly-isi-${l.id_layanan}`;

                    return (
                      <li
                        key={l.id_layanan}
                        className={`ly-baris ${buka ? "on" : ""}`}
                        style={{ "--i": i }}
                        onPointerEnter={(e) => {
                          if (e.pointerType === "mouse")
                            setTerbuka(l.id_layanan);
                        }}
                      >
                        <button
                          type="button"
                          className="ly-kepala"
                          aria-expanded={buka}
                          aria-controls={idIsi}
                          onClick={() => setTerbuka(l.id_layanan)}
                          onFocus={() => setTerbuka(l.id_layanan)}
                        >
                          <span className="ly-nama">{l.nama_layanan}</span>
                          <span className="ly-harga">
                            {l.harga != null ? rupiah(l.harga) : "Hubungi kami"}
                          </span>
                          <Plus
                            className="ly-plus"
                            size={22}
                            aria-hidden="true"
                          />
                        </button>

                        <div id={idIsi} className="ly-isi">
                          <div className="ly-isi-dalam">
                            <p>{l.deskripsi || TEKS_UMUM}</p>
                            {l.harga != null ? (
                              <Link
                                to={`/booking/${l.id_layanan}`}
                                className="ly-booking"
                                tabIndex={buka ? 0 : -1}
                              >
                                Booking sekarang <ArrowRight size={18} />
                              </Link>
                            ) : (
                              <a
                                href={waLink(
                                  `Halo BigBoss Petshop, saya ingin tanya harga layanan ${l.nama_layanan}.`,
                                )}
                                target="_blank"
                                rel="noreferrer"
                                className="ly-booking"
                                tabIndex={buka ? 0 : -1}
                              >
                                Tanya harga <ArrowRight size={18} />
                              </a>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          )}
        </div>
      </section>
    </PublikLayout>
  );
}
