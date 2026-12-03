import Swal from "sweetalert2";

const gaya = Swal.mixin({
  buttonsStyling: false,
  reverseButtons: true,
  focusCancel: true,
  customClass: {
    popup: "!rounded-3xl !p-8",
    title: "!text-xl !font-extrabold !text-slate-900",
    htmlContainer: "!text-sm !text-slate-600",
    actions: "!gap-3",
    confirmButton:
      "rounded-full bg-[#050505] px-6 py-2.5 text-sm font-bold text-[#00B2FF] transition hover:bg-[#00B2FF] hover:text-black",
    cancelButton:
      "rounded-full bg-slate-100 px-6 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-200",
  },
});

// Pengganti confirm(): hasilnya true / false
export const konfirmasi = async ({
  judul = "Yakin?",
  teks = "",
  ya = "Ya",
  batal = "Batal",
  ikon = "question",
  bahaya = false,
} = {}) => {
  const hasil = await gaya.fire({
    title: judul,
    text: teks,
    icon: ikon,
    iconColor: bahaya ? "#ef4444" : "#00B2FF",
    showCancelButton: true,
    confirmButtonText: ya,
    cancelButtonText: batal,
    customClass: bahaya
      ? {
          ...gaya.params?.customClass,
          popup: "!rounded-3xl !p-8",
          title: "!text-xl !font-extrabold !text-slate-900",
          htmlContainer: "!text-sm !text-slate-600",
          actions: "!gap-3",
          confirmButton:
            "rounded-full bg-red-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-red-700",
          cancelButton:
            "rounded-full bg-slate-100 px-6 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-200",
        }
      : undefined,
  });
  return hasil.isConfirmed;
};

// Pengganti alert(): notifikasi kecil di pojok kanan atas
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
