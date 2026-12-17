import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Plus } from "lucide-react";
import { rupiah, waLink } from "../../lib/publik";
import "./layananPublik.css";

// Dipakai bila layanan belum punya kolom deskripsi di database
const TEKS_UMUM =
  "Booking online dari rumah, datang sesuai jadwal, dan anabulmu langsung ditangani tanpa antre.";

export default function AkordeonLayanan({ layanan }) {
  const [terbuka, setTerbuka] = useState(layanan[0]?.id_layanan ?? null);

  return (
    <ul className="ly-daftar">
      {layanan.map((l, i) => {
        const buka = terbuka === l.id_layanan;
        const idIsi = `ly-isi-${l.id_layanan}`;

        return (
          <li
            key={l.id_layanan}
            className={`ly-baris ${buka ? "on" : ""}`}
            style={{ "--i": i }}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setTerbuka(l.id_layanan);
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
              <Plus className="ly-plus" size={22} aria-hidden="true" />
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
  );
}
