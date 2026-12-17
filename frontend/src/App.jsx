import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import AppLayout from "./layouts/AppLayout";
import Dashboard from "./pages/karyawan/Dashboard";
import Produk from "./pages/karyawan/produk/Produk";
import FormProduk from "./pages/karyawan/produk/FormProduk";
import Pelanggan from "./pages/karyawan/pelanggan/Pelanggan";
import FormPelanggan from "./pages/karyawan/pelanggan/FormPelanggan";
import Layanan from "./pages/karyawan/layanan/Layanan";
import FormLayanan from "./pages/karyawan/layanan/FormLayanan";
import BarangMasuk from "./pages/karyawan/barang-masuk/BarangMasuk";
import FormBarangMasuk from "./pages/karyawan/barang-masuk/FormBarangMasuk";
import DetailBarangMasuk from "./pages/karyawan/barang-masuk/DetailBarangMasuk";
import Transaksi from "./pages/karyawan/transaksi/Transaksi";
import FormTransaksi from "./pages/karyawan/transaksi/FormTransaksi";
import DetailTransaksi from "./pages/karyawan/transaksi/DetailTransaksiModal";
import Grooming from "./pages/karyawan/grooming/Grooming";
import FormGrooming from "./pages/karyawan/grooming/FormGrooming";
import DetailGrooming from "./pages/karyawan/grooming/DetailGroomingModal";
import LaporanStok from "./pages/karyawan/laporan/LaporanStok";
import LaporanPenjualan from "./pages/karyawan/laporan/LaporanPenjualan";
import LaporanGrooming from "./pages/karyawan/laporan/LaporanGrooming";
import LaporanPelanggan from "./pages/karyawan/laporan/LaporanPelanggan";
import LaporanBarangMasuk from "./pages/karyawan/laporan/LaporanBarangMasuk";
import StatusGrooming from "./pages/akun/StatusGrooming";
import RiwayatTransaksi from "./pages/akun/RiwayatTransaksi";
import Profil from "./pages/akun/Profil";
import Home from "./pages/home/Home";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import LayananPublik from "./pages/publik/LayananPublik";
import ProdukPublik from "./pages/publik/ProdukPublik";
import BookingLayanan from "./pages/publik/BookingLayanan";
import PesanProduk from "./pages/publik/PesanProduk";
import KeranjangProvider from "./context/KeranjangProvider";
import LupaPassword from "./pages/auth/LupaPassword";
import Diagnosa from "./pages/karyawan/diagnosa/Diagnosa";
import DiagnosaPublik from "./pages/diagnosa/Diagnosa";
import DiagnosaFoto from "./pages/diagnosa/DiagnosaFoto";

function App() {
  return (
    <BrowserRouter>
      <KeranjangProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/layanan" element={<LayananPublik />} />
          <Route path="/produk" element={<ProdukPublik />} />
          <Route path="/produk/:kode" element={<ProdukPublik />} />
          <Route path="/diagnosa" element={<DiagnosaPublik />} />
          <Route path="/diagnosa-foto" element={<DiagnosaFoto />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/lupa-password" element={<LupaPassword />} />

          <Route element={<ProtectedRoute roles={["pelanggan"]} />}>
            <Route path="/booking/:id" element={<BookingLayanan />} />
            <Route path="/pesan" element={<PesanProduk />} />
            <Route path="/pesan/:kode" element={<PesanProduk />} />
            <Route path="/akun" element={<AppLayout />}>
              <Route index element={<Navigate to="grooming" replace />} />
              <Route path="grooming" element={<StatusGrooming />} />
              <Route path="transaksi" element={<RiwayatTransaksi />} />
              <Route path="profil" element={<Profil />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute roles={["karyawan", "pimpinan"]} />}>
            <Route path="/karyawan" element={<AppLayout />}>
              <Route path="/karyawan/laporan/stok" element={<LaporanStok />} />
              <Route
                path="/karyawan/laporan/penjualan"
                element={<LaporanPenjualan />}
              />
              <Route
                path="/karyawan/laporan/grooming"
                element={<LaporanGrooming />}
              />
              <Route
                path="/karyawan/laporan/pelanggan"
                element={<LaporanPelanggan />}
              />
              <Route
                path="/karyawan/laporan/barang-masuk"
                element={<LaporanBarangMasuk />}
              />

              <Route element={<ProtectedRoute roles={["karyawan"]} />}>
                <Route index element={<Dashboard />} />

                <Route path="produk" element={<Produk />} />
                <Route path="produk/tambah" element={<FormProduk />} />
                <Route path="produk/edit/:kode" element={<FormProduk />} />
                <Route path="pelanggan" element={<Pelanggan />} />
                <Route path="pelanggan/tambah" element={<FormPelanggan />} />
                <Route path="pelanggan/edit/:id" element={<FormPelanggan />} />
                <Route path="layanan" element={<Layanan />} />
                <Route path="layanan/tambah" element={<FormLayanan />} />
                <Route path="layanan/edit/:id" element={<FormLayanan />} />
                <Route path="barang-masuk" element={<BarangMasuk />} />
                <Route
                  path="barang-masuk/tambah"
                  element={<FormBarangMasuk />}
                />
                <Route
                  path="barang-masuk/:kode"
                  element={<DetailBarangMasuk />}
                />
                <Route path="transaksi" element={<Transaksi />} />
                <Route path="transaksi/tambah" element={<FormTransaksi />} />
                <Route path="transaksi/:kode" element={<DetailTransaksi />} />
                <Route path="grooming" element={<Grooming />} />
                <Route path="grooming/tambah" element={<FormGrooming />} />
                <Route path="grooming/:kode" element={<DetailGrooming />} />
                <Route path="diagnosa" element={<Diagnosa />} />
              </Route>
            </Route>
          </Route>
        </Routes>
      </KeranjangProvider>
    </BrowserRouter>
  );
}

export default App;
