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
import LaporanSegera from "./pages/karyawan/laporan/LaporanSegera";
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

function App() {
  return (
    <BrowserRouter>
      <KeranjangProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/layanan" element={<LayananPublik />} />
          <Route path="/produk" element={<ProdukPublik />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute roles={["pelanggan"]} />}>
            <Route path="/booking/:id" element={<BookingLayanan />} />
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
              <Route
                path="laporan/stok"
                element={<LaporanSegera judul="Laporan Stok" />}
              />
              <Route
                path="laporan/penjualan"
                element={<LaporanSegera judul="Laporan Penjualan" />}
              />
              <Route
                path="laporan/grooming"
                element={<LaporanSegera judul="Laporan Grooming" />}
              />
              <Route
                path="laporan/pelanggan"
                element={<LaporanSegera judul="Laporan Pelanggan" />}
              />
              <Route
                path="laporan/barang-masuk"
                element={<LaporanSegera judul="Laporan Barang Masuk" />}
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
              </Route>
            </Route>
          </Route>
        </Routes>
      </KeranjangProvider>
    </BrowserRouter>
  );
}

export default App;
