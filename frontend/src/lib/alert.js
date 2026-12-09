import Swal from "sweetalert2";

const CSS = `
.swal-popup { border-radius: 24px !important; padding: 2rem !important; }
.swal-title { font-size: 1.25rem !important; font-weight: 800 !important; color: #0f172a !important; padding: 0 !important; }
.swal-text { font-size: .875rem !important; color: #475569 !important; }
.swal-actions { gap: .75rem !important; }
.swal-btn { border: 0; border-radius: 9999px; padding: .625rem 1.5rem; font-size: .875rem; font-weight: 700; cursor: pointer; transition: background .15s, color .15s; }
.swal-btn:focus-visible { outline: 3px solid rgba(0, 178, 255, .4); outline-offset: 2px; }
.swal-ya { background: #050505; color: #00B2FF; }
.swal-ya:hover { background: #00B2FF; color: #000; }
.swal-ya-bahaya { background: #dc2626; color: #fff; }
.swal-ya-bahaya:hover { background: #b91c1c; }
.swal-batal { background: #f1f5f9; color: #334155; }
.swal-batal:hover { background: #e2e8f0; }
.swal2-container { align-items: center !important; justify-content: center !important; }
.swal-popup { border-radius: 24px !important; padding: 2rem !important; }
`;

// Suntik CSS satu kali saja
if (typeof document !== "undefined" && !document.getElementById("swal-gaya")) {
  const el = document.createElement("style");
  el.id = "swal-gaya";
  el.textContent = CSS;
  document.head.appendChild(el);
}

// Pengganti confirm(): hasilnya true / false
export const konfirmasi = async ({
  judul = "Yakin?",
  teks = "",
  ya = "Ya",
  batal = "Batal",
  ikon = "question",
  bahaya = false,
} = {}) => {
  const hasil = await Swal.fire({
    title: judul,
    text: teks,
    icon: ikon,
    iconColor: bahaya ? "#ef4444" : "#00B2FF",
    position: "center",
    heightAuto: false,
    showCancelButton: true,
    confirmButtonText: ya,
    cancelButtonText: batal,
    buttonsStyling: false,
    reverseButtons: true,
    focusCancel: true,
    customClass: {
      popup: "swal-popup",
      title: "swal-title",
      htmlContainer: "swal-text",
      actions: "swal-actions",
      confirmButton: `swal-btn ${bahaya ? "swal-ya-bahaya" : "swal-ya"}`,
      cancelButton: "swal-btn swal-batal",
    },
  });
  return hasil.isConfirmed;
};

export const toast = (teks, ikon = "success") =>
  Swal.fire({
    toast: true,
    position: "top-end",
    icon: ikon,
    iconColor: ikon === "success" ? "#00B2FF" : undefined,
    title: teks,
    showConfirmButton: false,
    timer: 2200,
    timerProgressBar: true,
  });
