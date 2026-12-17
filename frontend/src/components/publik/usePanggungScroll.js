import { useCallback, useEffect, useRef, useState } from "react";

export const JUMLAH_LAYAR = 3; // 0 = carousel, 1 = detail, 2 = deskripsi

const jepit = (v, a, b) => Math.min(Math.max(v, a), b);
const campur = (a, b, t) => a + (b - a) * t;
const halus = (t) => t * t * (3 - 2 * t);
const keluar = (t) => 1 - Math.pow(1 - t, 3);

const campurPose = (a, b, t) => ({
  x: campur(a.x, b.x, t),
  y: campur(a.y, b.y, t),
  r: campur(a.r, b.r, t),
  ry: campur(a.ry, b.ry, t),
  s: campur(a.s, b.s, t),
});

/* Posisi kartu aktif di layar detail (1) dan deskripsi (2) */
function poseLayar(lebar) {
  if (lebar <= 768) {
    return [
      { x: 0, y: -48, r: -6, ry: 0, s: 0.95 },
      { x: 0, y: -90, r: 8, ry: 14, s: 0.72 },
    ];
  }
  return [
    { x: Math.min(lebar * 0.24, 360), y: 32, r: -9, ry: 0, s: 1.45 },
    { x: -Math.min(lebar * 0.26, 380), y: 16, r: 8, ry: 18, s: 1.3 },
  ];
}

export function usePanggungScroll({
  lintasanRef,
  panggungRef,
  idx,
  siap,
  onGeser,
}) {
  const [layar, setLayar] = useState(0);
  const data = useRef({ idx, onGeser });
  data.current = { idx, onGeser };

  const posisi = useRef(idx); // posisi carousel yang sudah diperhalus
  const animasi = useRef(0); // id rAF untuk scroll otomatis

  /* ---------- ukuran ---------- */
  const ukur = useCallback(() => {
    const lintasan = lintasanRef.current;
    const panggung = panggungRef.current;
    if (!lintasan || !panggung) return null;
    const tinggi = panggung.offsetHeight;
    const atas = lintasan.getBoundingClientRect().top + window.scrollY;
    return { tinggi, atas, p: (window.scrollY - atas) / tinggi };
  }, [lintasanRef, panggungRef]);

  /* ---------- scroll ke layar tertentu ---------- */
  const keLayar = useCallback(
    (n, langsung = false) => {
      const u = ukur();
      if (!u) return;
      const tujuan = u.atas + jepit(n, 0, JUMLAH_LAYAR - 1) * u.tinggi;
      const awal = window.scrollY;
      const pelan = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      cancelAnimationFrame(animasi.current);
      animasi.current = 0;
      const set = (y) => window.scrollTo({ top: y, behavior: "instant" });
      if (langsung || pelan) return set(tujuan);

      const mulai = performance.now();
      const jalan = (kini) => {
        const t = jepit((kini - mulai) / 1100, 0, 1);
        set(campur(awal, tujuan, keluar(t)));
        animasi.current = t < 1 ? requestAnimationFrame(jalan) : 0;
      };
      animasi.current = requestAnimationFrame(jalan);
    },
    [ukur],
  );

  /* ---------- loop animasi: posisi scroll mengendalikan semuanya ---------- */
  useEffect(() => {
    if (!siap) return;
    const pelan = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let sebelum = performance.now();
    const lahir = sebelum;
    let p = jepit(ukur()?.p ?? 0, 0, JUMLAH_LAYAR - 1);
    let layarKini = -1;

    const gambar = (kini) => {
      raf = requestAnimationFrame(gambar);
      const dt = Math.min((kini - sebelum) / 1000, 0.05);
      sebelum = kini;
      const u = ukur();
      const panggung = panggungRef.current;
      if (!u || !panggung) return;

      const { idx } = data.current;
      const target = jepit(u.p, 0, JUMLAH_LAYAR - 1);
      p = pelan ? target : campur(p, target, 1 - Math.exp(-dt * 12));
      posisi.current = pelan
        ? idx
        : campur(posisi.current, idx, 1 - Math.exp(-dt * 9));

      const n = Math.round(p);
      if (n !== layarKini) setLayar((layarKini = n));

      const lebar = window.innerWidth;
      const jarakKartu = jepit(lebar * 0.17, 105, 270);
      const [pose1, pose2] = poseLayar(lebar);
      const lewat = jepit(p * 2, 0, 1); // 0..1 selama meninggalkan carousel
      const waktu = (kini - lahir) / 1000;

      panggung.querySelectorAll("[data-i]").forEach((el) => {
        const i = Number(el.dataset.i);
        const d = i - posisi.current;
        const a = Math.min(Math.abs(d), 4);
        const f = jepit(1 - a, 0, 1); // 1 = tepat di tengah

        let pose = {
          x: d * jarakKartu,
          y: a * a * 9 - 4 * f,
          r: d * 7 - 5 * f,
          ry: -16 * d,
          s: 1 - a * 0.1 + 0.24 * f,
        };
        let pudar = 1 - a * 0.12;

        if (i === idx) {
          pose = campurPose(pose, pose1, halus(jepit(p, 0, 1)));
          pose = campurPose(pose, pose2, halus(jepit(p - 1, 0, 1)));
        } else {
          pudar *= 1 - lewat;
          pose.x += Math.sign(d) * lewat * 160;
        }

        // animasi masuk, berurutan dari tengah
        const m = pelan ? 1 : keluar(jepit((waktu - a * 0.09) / 1.1, 0, 1));
        pose.y += (1 - m) * 140;
        pose.r += (1 - m) * d * 21;
        pose.s *= 0.55 + 0.45 * m;

        el.style.transform = `translate3d(${pose.x}px, ${pose.y}px, 0) rotate(${pose.r}deg) rotateY(${pose.ry}deg) scale(${pose.s})`;
        el.style.opacity = pudar * m;
        el.style.filter =
          i === idx ? "none" : `brightness(${1 - a * 0.3 * (1 - f)})`;
        el.style.zIndex = i === idx ? 20 : 19 - Math.round(a);
        el.style.pointerEvents = p < 0.1 ? "auto" : "none";
      });

      // lapisan teks memudar sesuai jaraknya dari posisi scroll
      panggung.querySelectorAll("[data-panel]").forEach((el) => {
        const terlihat = jepit(
          1 - Math.abs(p - Number(el.dataset.panel)) * 2,
          0,
          1,
        );
        el.style.opacity = terlihat;
        el.style.visibility = terlihat > 0.01 ? "visible" : "hidden";
      });

      panggung.style.setProperty("--maju", p / (JUMLAH_LAYAR - 1));
      panggung.style.setProperty("--lewat", lewat);
    };

    raf = requestAnimationFrame(gambar);
    return () => cancelAnimationFrame(raf);
  }, [siap, ukur, panggungRef]);

  /* ---------- wheel dibelokkan + snap setelah scroll/geser berhenti ---------- */
  useEffect(() => {
    const panggung = panggungRef.current;
    if (!siap || !panggung) return;
    let terakhirWheel = 0;
    let terpakai = false; // satu gerakan trackpad = satu langkah
    let disentuh = false;
    let jeda = 0;

    const onWheel = (e) => {
      if (e.ctrlKey) return; // jangan ganggu zoom
      const u = ukur();
      if (!u) return;
      const kini = performance.now();
      if (kini - terakhirWheel > 160) terpakai = false;
      terakhirWheel = kini;

      // geser kiri/kanan di carousel = ganti produk
      if (u.p < 0.1 && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        if (!terpakai && Math.abs(e.deltaX) > 8) {
          terpakai = true;
          data.current.onGeser(e.deltaX > 0 ? 1 : -1);
        }
        return;
      }

      const arah = Math.sign(e.deltaY);
      if (!arah || u.p > JUMLAH_LAYAR - 1 + 0.02) return;
      const tujuan =
        arah > 0 ? Math.floor(u.p + 0.02) + 1 : Math.ceil(u.p - 0.02) - 1;
      const diLuar = tujuan < 0 || tujuan > JUMLAH_LAYAR - 1;
      // di ujung panggung, biarkan browser scroll biasa (ke ulasan / ke atas)
      if (diLuar && !animasi.current && !terpakai) return;

      e.preventDefault();
      if (animasi.current || terpakai || diLuar || Math.abs(e.deltaY) < 4)
        return;
      terpakai = true;
      keLayar(tujuan);
    };

    const rapikan = () => {
      clearTimeout(jeda);
      jeda = setTimeout(() => {
        const u = ukur();
        if (!u || disentuh || animasi.current) return;
        if (u.p <= 0 || u.p >= JUMLAH_LAYAR - 1) return;
        const n = Math.round(u.p);
        if (Math.abs(u.p - n) > 0.005) keLayar(n);
      }, 180);
    };
    const onSentuh = () => {
      disentuh = true;
      cancelAnimationFrame(animasi.current);
      animasi.current = 0;
    };
    const onLepas = () => {
      disentuh = false;
      rapikan();
    };

    panggung.addEventListener("wheel", onWheel, { passive: false });
    panggung.addEventListener("touchstart", onSentuh, { passive: true });
    panggung.addEventListener("touchend", onLepas, { passive: true });
    panggung.addEventListener("touchcancel", onLepas, { passive: true });
    window.addEventListener("scroll", rapikan, { passive: true });
    return () => {
      clearTimeout(jeda);
      cancelAnimationFrame(animasi.current);
      animasi.current = 0;
      panggung.removeEventListener("wheel", onWheel);
      panggung.removeEventListener("touchstart", onSentuh);
      panggung.removeEventListener("touchend", onLepas);
      panggung.removeEventListener("touchcancel", onLepas);
      window.removeEventListener("scroll", rapikan);
    };
  }, [siap, ukur, keLayar, panggungRef]);

  return { layar, keLayar, ukur, posisi };
}
