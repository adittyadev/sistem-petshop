import { useLayoutEffect, useRef, useState } from "react";

/* Teks muncul per huruf. Huruf naik dari balik "mask" (overflow hidden per kata).
   Animasinya dipicu oleh class .tampil pada elemen induk. */
export function Huruf({ teks = "" }) {
  let n = 0;
  return (
    <span className="tm" aria-label={teks} role="text">
      {teks.split(" ").map((kata, k) => (
        <span key={k} aria-hidden="true">
          <span className="tm-kata">
            {Array.from(kata).map((huruf, h) => (
              <span key={h} className="tm-huruf" style={{ "--i": n++ }}>
                {huruf}
              </span>
            ))}
          </span>{" "}
        </span>
      ))}
    </span>
  );
}

/* Teks muncul per baris. Posisi tiap kata diukur untuk tahu ia ada di baris ke berapa. */
export function Baris({ teks = "", className = "" }) {
  const ref = useRef(null);
  const [baris, setBaris] = useState([]);
  const kata = teks.split(/\s+/).filter(Boolean);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ukur = () => {
      let atas = null;
      let nomor = -1;
      setBaris(
        Array.from(el.children, (anak) => {
          if (anak.offsetTop !== atas) {
            atas = anak.offsetTop;
            nomor++;
          }
          return nomor;
        }),
      );
    };
    ukur();
    const pengamat = new ResizeObserver(ukur);
    pengamat.observe(el);
    return () => pengamat.disconnect();
  }, [teks]);

  return (
    <p ref={ref} className={`tm-paragraf ${className}`}>
      {kata.map((k, i) => (
        <span key={i} className="tm-mask">
          <span className="tm-baris" style={{ "--b": baris[i] || 0 }}>
            {k}&nbsp;
          </span>
        </span>
      ))}
    </p>
  );
}
