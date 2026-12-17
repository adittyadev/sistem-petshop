// sumber  : foto di modal (cadangan kalau card produk tidak ditemukan)
// kode    : kode_produk, untuk mencari foto di card produk
export function terbangKeKeranjang(kode, sumber) {
  const tujuan = [...document.querySelectorAll("[data-keranjang]")].find(
    (el) => el.getClientRects().length > 0,
  );
  if (!tujuan) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Ambil data foto sebelum modal ditutup (cadangan)
  const potret = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    let src = el.currentSrc || el.src || "";
    if (!src && cs.backgroundImage !== "none") {
      src = cs.backgroundImage.replace(/^url\(["']?|["']?\)$/g, "");
    }
    return {
      left: r.left,
      top: r.top,
      width: r.width,
      height: r.height,
      src,
      radius:
        cs.borderRadius && cs.borderRadius !== "0px" ? cs.borderRadius : "16px",
    };
  };
  const cadangan = potret(sumber);

  // Tunggu modal benar-benar hilang, baru ukur posisi card yang asli
  setTimeout(() => {
    const card = document.querySelector(`[data-foto-produk="${kode}"]`);
    const a = potret(card) || cadangan;
    if (!a) return;
    jalankan(a, tujuan);
  }, 60);
}

function jalankan(a, tujuan) {
  const b = tujuan.getBoundingClientRect();
  const cx0 = a.left + a.width / 2;
  const cy0 = a.top + a.height / 2;
  const cx1 = b.left + b.width / 2;
  const cy1 = b.top + b.height / 2;

  const BESAR = 96; // ukuran lingkaran setelah mengecil
  const KECIL = 70; // ukuran di puncak lompatan
  const apexX = (cx0 + cx1) / 2;
  const apexY = Math.max(24, (cy0 + cy1) / 2 - 170);

  const el = document.createElement("div");
  Object.assign(el.style, {
    position: "fixed",
    zIndex: 99999,
    pointerEvents: "none",
    overflow: "hidden",
    border: "4px solid #fff",
    boxSizing: "border-box",
    background: a.src ? `center / cover no-repeat url("${a.src}")` : "#FFE600",
    boxShadow: "0 14px 30px rgba(0,0,0,.4)",
  });
  document.body.appendChild(el);

  const kotak = (cx, cy, w, h) => ({
    left: `${cx - w / 2}px`,
    top: `${cy - h / 2}px`,
    width: `${w}px`,
    height: `${h}px`,
  });

  const anim = el.animate(
    [
      // 1) mulai: sebesar foto di card
      {
        left: `${a.left}px`,
        top: `${a.top}px`,
        width: `${a.width}px`,
        height: `${a.height}px`,
        borderRadius: a.radius,
        transform: "rotate(0deg)",
        opacity: 1,
        offset: 0,
        easing: "cubic-bezier(.6,0,.2,1)",
      },
      // 2) mengecil jadi lingkaran di tempat
      {
        ...kotak(cx0, cy0, BESAR, BESAR),
        borderRadius: "50%",
        transform: "rotate(0deg)",
        opacity: 1,
        offset: 0.3,
        easing: "cubic-bezier(.2,.7,.4,1)",
      },
      // 3) puncak lompatan
      {
        ...kotak(apexX, apexY, KECIL, KECIL),
        borderRadius: "50%",
        transform: "rotate(220deg)",
        opacity: 1,
        offset: 0.65,
        easing: "cubic-bezier(.6,0,.9,.5)",
      },
      // 4) mendarat di keranjang
      {
        ...kotak(cx1, cy1, 16, 16),
        borderRadius: "50%",
        transform: "rotate(400deg)",
        opacity: 0.7,
        offset: 1,
      },
    ],
    { duration: 1300, fill: "forwards" },
  );

  anim.onfinish = () => {
    el.remove();
    tujuan.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.35)" },
        { transform: "scale(0.92)" },
        { transform: "scale(1)" },
      ],
      { duration: 380, easing: "ease-out" },
    );
  };
}
