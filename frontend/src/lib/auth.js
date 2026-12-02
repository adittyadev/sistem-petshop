export const getToken = () => localStorage.getItem("token");

export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

export const simpanSesi = (token, user) => {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
};

export const hapusSesi = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

// Halaman tujuan setelah login, sesuai peran
export const halamanAwal = (role) => {
  if (role === "karyawan") return "/karyawan";
  if (role === "pimpinan") return "/karyawan/laporan/penjualan";
  return "/";
};

// Tautan "area saya" di navbar Home
export const tautanAkun = (role) =>
  ({
    karyawan: { to: "/karyawan", label: "Panel" },
    pimpinan: { to: "/karyawan/laporan/penjualan", label: "Laporan" },
    pelanggan: { to: "/akun", label: "Akun Saya" },
  })[role] || null;
