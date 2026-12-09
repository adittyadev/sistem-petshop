import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin, Search, X } from "lucide-react";

const PADANG = [-0.9471, 100.4172];
const NOMINATIM = "https://nominatim.openstreetmap.org";
const rapikan = (a) => (a || "").replace(/, Indonesia$/, "");

export default function ModalAlamat({ buka, onTutup, onPilih }) {
  const elPeta = useRef(null);
  const peta = useRef(null);
  const [cari, setCari] = useState("");
  const [alamat, setAlamat] = useState("");
  const [error, setError] = useState("");
  const [mencari, setMencari] = useState(false);

  useEffect(() => {
    if (!buka) return;
    const onKey = (e) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", onKey);
    const lama = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = lama;
    };
  }, [buka, onTutup]);

  useEffect(() => {
    if (!buka || !elPeta.current) return;
    setCari("");
    setAlamat("");
    setError("");

    const map = L.map(elPeta.current, { zoomControl: true }).setView(
      PADANG,
      16,
    );
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap",
    }).addTo(map);
    peta.current = map;

    let timer;
    let ctrl;
    // setelah peta berhenti digeser, ambil alamat dari titik tengah
    const ambilAlamat = () => {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        ctrl?.abort();
        ctrl = new AbortController();
        const { lat, lng } = map.getCenter();
        try {
          const res = await fetch(
            `${NOMINATIM}/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=id`,
            { signal: ctrl.signal },
          );
          const json = await res.json();
          setAlamat(rapikan(json.display_name));
        } catch (e) {
          if (e.name !== "AbortError") setAlamat("");
        }
      }, 700);
    };

    map.on("moveend", ambilAlamat);
    ambilAlamat();

    return () => {
      clearTimeout(timer);
      ctrl?.abort();
      map.remove();
      peta.current = null;
    };
  }, [buka]);

  const cariAlamat = async () => {
    if (!cari.trim() || !peta.current) return;
    setError("");
    setMencari(true);
    try {
      const res = await fetch(
        `${NOMINATIM}/search?format=jsonv2&limit=1&countrycodes=id&accept-language=id&q=${encodeURIComponent(cari)}`,
      );
      const [hasil] = await res.json();
      if (!hasil) return setError("Alamat tidak ditemukan.");
      peta.current.setView([hasil.lat, hasil.lon], 17);
    } catch {
      setError("Gagal mencari alamat.");
    } finally {
      setMencari(false);
    }
  };

  const pilih = () => {
    onPilih(alamat);
    onTutup();
  };

  if (!buka) return null;

  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={onTutup}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pilih Alamat di Peta"
        className="relative w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onTutup}
          aria-label="Tutup"
          className="absolute right-4 top-4 rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
        >
          <X size={20} />
        </button>

        <h3 className="text-lg font-bold text-slate-900">
          Pilih Alamat di Peta
        </h3>

        <div className="mt-4 flex items-center gap-2 rounded-full bg-slate-100 py-1.5 pl-4 pr-1.5">
          <Search size={17} className="shrink-0 text-slate-400" />
          <input
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                cariAlamat();
              }
            }}
            aria-label="Cari alamat di peta"
            placeholder="Cari alamat (cth: Ulak Karang, Padang)..."
            className="w-full bg-transparent text-sm outline-none"
          />
          <button
            type="button"
            onClick={cariAlamat}
            disabled={mencari || !cari.trim()}
            className="shrink-0 rounded-full bg-[#050505] px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#00B2FF] hover:text-black disabled:opacity-50"
          >
            {mencari ? "..." : "Cari"}
          </button>
        </div>

        <div className="relative mt-4 h-80 overflow-hidden rounded-2xl bg-slate-100">
          <div ref={elPeta} className="h-full w-full" />
          <MapPin
            size={36}
            className="pointer-events-none absolute left-1/2 top-1/2 z-[500] -translate-x-1/2 -translate-y-full fill-[#00B2FF] text-[#050505]"
          />
        </div>

        {error && (
          <p className="mt-3 text-sm font-semibold text-red-600">{error}</p>
        )}

        <p className="mt-3 min-h-10 text-sm text-slate-600">
          {alamat || "Geser peta sampai pin berada di lokasi Anda."}
        </p>

        <button
          type="button"
          onClick={pilih}
          disabled={!alamat}
          className="mt-3 w-full rounded-full bg-[#050505] py-2.5 font-bold text-white transition hover:bg-[#00B2FF] hover:text-black disabled:opacity-60"
        >
          Gunakan Alamat Ini
        </button>
      </div>
    </div>
  );
}