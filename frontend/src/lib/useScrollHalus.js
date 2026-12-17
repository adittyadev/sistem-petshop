import { useEffect, useRef } from "react";
import Lenis from "lenis";

/**
 * Scroll halus (inersia) + variabel CSS untuk animasi berbasis scroll:
 *   --sy    jarak scroll dalam px   (dipakai parallax hero)
 *   --prog  progres 0..1            (dipakai progress bar)
 * Mengembalikan ref ke instance Lenis, untuk scrollTo programatik.
 */
export default function useScrollHalus() {
  const lenisRef = useRef(null);

  useEffect(() => {
    // hormati pengguna yang mematikan animasi
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    const perbarui = ({ scroll, progress }) => {
      root.style.setProperty(
        "--sy",
        Math.min(scroll, window.innerHeight * 1.2),
      );
      root.style.setProperty("--prog", progress);
    };
    lenis.on("scroll", perbarui);
    perbarui(lenis);

    let id;
    const raf = (t) => {
      lenis.raf(t);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
      lenisRef.current = null;
      root.style.removeProperty("--sy");
      root.style.removeProperty("--prog");
    };
  }, []);

  return lenisRef;
}
