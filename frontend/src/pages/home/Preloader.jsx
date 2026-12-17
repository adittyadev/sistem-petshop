import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { PawPrint } from "lucide-react";
import "./preloader.css";

export const EVENT_MASUK = "bb:masuk";
const KUNCI = "bb-preloader-selesai";

export function preloaderSelesai() {
  try {
    return sessionStorage.getItem(KUNCI) === "1";
  } catch {
    return false;
  }
}
function tandai() {
  try {
    sessionStorage.setItem(KUNCI, "1");
  } catch {
    /* abaikan */
  }
}

// Tampil sekali per sesi browser, setiap kali tab baru dibuka.
export default function Preloader() {
  const [tampil, setTampil] = useState(() => !preloaderSelesai());
  const root = useRef(null);
  const angka = useRef(null);

  useEffect(() => {
    if (!tampil) return;

    // Pengguna yang mematikan animasi: lewati preloader
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      tandai();
      window.dispatchEvent(new Event(EVENT_MASUK));
      setTampil(false);
      return;
    }

    const html = document.documentElement;
    const overflowLama = html.style.overflow;
    html.style.overflow = "hidden";

    const obj = { v: 0 };
    let dimuat = document.readyState === "complete";
    const onLoad = () => {
      dimuat = true;
    };
    window.addEventListener("load", onLoad);

    const tulis = () => {
      if (angka.current) angka.current.textContent = Math.round(obj.v);
    };

    const keluar = () => {
      gsap.to(obj, {
        v: 100,
        duration: 0.4,
        ease: "power1.out",
        onUpdate: tulis,
        onComplete: () => {
          gsap.to(root.current, {
            yPercent: -100,
            duration: 0.9,
            delay: 0.15,
            ease: "power4.inOut",
            onStart: () => {
              tandai();
              window.dispatchEvent(new Event(EVENT_MASUK));
            },
            onComplete: () => {
              html.style.overflow = overflowLama;
              setTampil(false);
            },
          });
        },
      });
    };

    // Berhenti di 90% sampai halaman benar-benar selesai dimuat
    const cek = () => {
      if (dimuat) {
        gsap.ticker.remove(cek);
        keluar();
      }
    };
    gsap.to(obj, {
      v: 90,
      duration: 1.6,
      ease: "power2.out",
      onUpdate: tulis,
      onComplete: () => gsap.ticker.add(cek),
    });

    return () => {
      gsap.ticker.remove(cek);
      gsap.killTweensOf([obj, root.current]);
      window.removeEventListener("load", onLoad);
      html.style.overflow = overflowLama;
    };
  }, [tampil]);

  if (!tampil) return null;

  return (
    <div ref={root} className="pl" role="status" aria-live="polite">
      <p className="pl-kecil">BigBoss Petshop · Padang</p>

      <h2 className="pl-judul" aria-label="Memuat">
        Loading
        <br />
        Anabul
      </h2>

      <div className="pl-bawah">
        <div className="pl-jalur" aria-hidden="true">
          <div className="pl-track">
            {[0, 1].map((k) => (
              <div key={k} className="pl-grup">
                {Array.from({ length: 8 }).map((_, i) => (
                  <span key={i}>
                    <PawPrint size={26} />
                    BigBoss Petshop
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <p className="pl-angka">
          <span ref={angka}>0</span>%
        </p>
      </div>
    </div>
  );
}
