import { useRef } from "react";

/**
 * Pembungkus kartu dengan efek 3D:
 * - kartu miring mengikuti posisi kursor
 * - ada kilau cahaya yang ikut bergerak
 * - kembali ke posisi semula saat kursor keluar
 * Di HP (sentuhan) efek miring dimatikan agar scroll tetap nyaman.
 */
export default function Kartu3D({
  children,
  className = "",
  wrapClassName = "",
  style,
  intensitas = 14,
}) {
  const ref = useRef(null);
  const frame = useRef(0);

  const atur = (rx, ry, gx, gy) => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", `${rx}deg`);
    el.style.setProperty("--ry", `${ry}deg`);
    el.style.setProperty("--gx", `${gx}%`);
    el.style.setProperty("--gy", `${gy}%`);
  };

  const onMove = (e) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;

    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() =>
      atur(
        ((0.5 - y) * intensitas).toFixed(2),
        ((x - 0.5) * intensitas).toFixed(2),
        (x * 100).toFixed(1),
        (y * 100).toFixed(1),
      ),
    );
  };

  const onLeave = () => {
    cancelAnimationFrame(frame.current);
    atur(0, 0, 50, 50);
  };

  return (
    <div
      className={`bb-3d-wrap h-full ${wrapClassName}`}
      style={style}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div ref={ref} className={`bb-3d h-full ${className}`}>
        {children}
        <span className="bb-3d-glare" aria-hidden="true" />
      </div>
    </div>
  );
}