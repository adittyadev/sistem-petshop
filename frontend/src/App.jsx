import { BrowserRouter, Routes, Route } from "react-router-dom";

import KaryawanLayout from "./layouts/KaryawanLayout";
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
import DetailTransaksi from "./pages/karyawan/transaksi/DetailTransaksi";
import Grooming from "./pages/karyawan/grooming/Grooming";
import FormGrooming from "./pages/karyawan/grooming/FormGrooming";
import DetailGrooming from "./pages/karyawan/grooming/DetailGrooming";
import Home from "./pages/home/Home";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Halaman publik */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Hanya karyawan dan pimpinan */}
        <Route element={<ProtectedRoute roles={["karyawan", "pimpinan"]} />}>
          <Route path="/karyawan" element={<KaryawanLayout />}>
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
            <Route path="barang-masuk/tambah" element={<FormBarangMasuk />} />
            <Route path="barang-masuk/:kode" element={<DetailBarangMasuk />} />
            <Route path="transaksi" element={<Transaksi />} />
            <Route path="transaksi/tambah" element={<FormTransaksi />} />
            <Route path="transaksi/:kode" element={<DetailTransaksi />} />
            <Route path="grooming" element={<Grooming />} />
            <Route path="grooming/tambah" element={<FormGrooming />} />
            <Route path="grooming/:kode" element={<DetailGrooming />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
