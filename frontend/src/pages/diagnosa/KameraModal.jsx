import { useEffect, useRef, useState } from "react";
import { X, SwitchCamera, Camera } from "lucide-react";

export default function KameraModal({ onAmbil, onTutup, onGagal }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [hadap, setHadap] = useState("environment"); // environment = kamera belakang
  const [siap, setSiap] = useState(false);
  const [error, setError] = useState("");

  // Nyalakan kamera (dijalankan ulang saat kamera depan/belakang diganti)
  useEffect(() => {
    let batal = false;
    setSiap(false);
    setError("");

    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: hadap },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });
        if (batal) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setSiap(true);
      } catch (e) {
        if (batal) return;
        setError(
          e.name === "NotAllowedError"
            ? "Izin kamera ditolak. Aktifkan izin kamera di browser, lalu coba lagi."
            : "Kamera tidak ditemukan atau tidak bisa dibuka.",
        );
      }
    })();

    return () => {
      batal = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [hadap]);

  // Esc untuk menutup + kunci scroll halaman
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", onKey);
    const lama = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = lama;
    };
  }, [onTutup]);

  const ambil = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d").drawImage(v, 0, 0);
    c.toBlob((b) => b && onAmbil(b), "image/jpeg", 0.9);
  };

  return (
    <div className="fixed inset-0 z-[80] flex flex-col bg-black">
      <div className="flex items-center justify-between p-4 text-white">
        <p className="font-bold">Arahkan kamera ke objek</p>
        <button
          type="button"
          onClick={onTutup}
          aria-label="Tutup kamera"
          className="grid h-10 w-10 place-items-center rounded-full bg-white/15 hover:bg-white/30"
        >
          <X size={20} />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center">
        <video
          ref={videoRef}
          playsInline
          muted
          className="max-h-full max-w-full object-contain"
          style={{ transform: hadap === "user" ? "scaleX(-1)" : "none" }}
        />

        {!siap && !error && (
          <p className="absolute text-sm text-white/70">Membuka kamera...</p>
        )}

        {error && (
          <div className="absolute mx-6 max-w-sm rounded-2xl bg-white p-5 text-center">
            <p className="font-semibold text-slate-800">{error}</p>
            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={onGagal}
                className="rounded-full bg-[#FFE600] py-2.5 font-bold text-black"
              >
                Pakai kamera bawaan HP
              </button>
              <button
                type="button"
                onClick={onTutup}
                className="rounded-full py-2 text-sm font-semibold text-slate-500"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-10 p-6">
        <span className="w-12" />
        <button
          type="button"
          onClick={ambil}
          disabled={!siap}
          aria-label="Ambil foto"
          className="grid h-20 w-20 place-items-center rounded-full border-4 border-white bg-white/20 transition active:scale-95 disabled:opacity-40"
        >
          <Camera size={30} className="text-white" />
        </button>
        <button
          type="button"
          onClick={() =>
            setHadap((h) => (h === "environment" ? "user" : "environment"))
          }
          aria-label="Ganti kamera"
          className="grid h-12 w-12 place-items-center rounded-full bg-white/15 text-white hover:bg-white/30"
        >
          <SwitchCamera size={22} />
        </button>
      </div>
    </div>
  );
}
