import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { User, Mail, AtSign, Phone, MapPin } from "lucide-react";
import AuthLayout, { Field, PasswordField } from "./AuthLayout";
import LoadingMasuk, { DURASI_LOADING } from "./LoadingMasuk";
import { getToken, getUser, simpanSesi } from "../../lib/auth";

const API = "http://localhost:5000";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nama_lengkap: "",
    email: "",
    username: "",
    no_hp: "",
    alamat: "",
    password: "",
    konfirmasi: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [pindah, setPindah] = useState(false);
  const [nama, setNama] = useState("");

  // Sudah login: arahkan, kecuali sedang animasi loading setelah daftar
  if (!pindah && getToken() && getUser()) {
    return <Navigate to="/" replace />;
  }

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.konfirmasi)
      return setError("Konfirmasi password tidak sama");

    setLoading(true);
    try {
      const data = {
        nama_lengkap: form.nama_lengkap,
        email: form.email,
        username: form.username,
        no_hp: form.no_hp,
        alamat: form.alamat,
        password: form.password,
      };

      const res = await fetch(`${API}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();

      if (!json.success) {
        setError(json.message);
        setLoading(false);
        return;
      }

      setNama(json.user.nama_lengkap?.split(" ")[0] || "");
      setPindah(true);
      simpanSesi(json.token, json.user);

      await new Promise((r) => setTimeout(r, DURASI_LOADING));
      navigate("/", { replace: true });
    } catch (err) {
      console.error(err);
      setError("Gagal menghubungi server. Pastikan backend sudah berjalan.");
      setLoading(false);
    }
  };

  return (
    <>
      {pindah && (
        <LoadingMasuk
          judul={`Akun berhasil dibuat${nama ? `, ${nama}` : ""}!`}
          teks="Menyiapkan akunmu..."
        />
      )}

      <AuthLayout
        judul="Buat Akun Baru"
        subjudul="Daftar gratis dan nikmati layanan BigBoss Petshop."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <p className="bb-pop rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
              {error}
            </p>
          )}

          <Field
            ikon={User}
            name="nama_lengkap"
            placeholder="Nama lengkap"
            maxLength={100}
            autoComplete="name"
            value={form.nama_lengkap}
            onChange={handleChange}
            required
          />
          <Field
            ikon={Mail}
            type="email"
            name="email"
            placeholder="Email"
            maxLength={100}
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            required
          />
          <Field
            ikon={AtSign}
            name="username"
            placeholder="Username"
            maxLength={50}
            autoComplete="username"
            value={form.username}
            onChange={handleChange}
            required
          />
          <Field
            ikon={Phone}
            name="no_hp"
            placeholder="No. HP (opsional)"
            maxLength={20}
            autoComplete="tel"
            value={form.no_hp}
            onChange={handleChange}
          />
          <Field
            ikon={MapPin}
            name="alamat"
            placeholder="Alamat (opsional, maks. 60 karakter)"
            maxLength={60}
            value={form.alamat}
            onChange={handleChange}
          />
          <PasswordField
            name="password"
            placeholder="Password (minimal 8 karakter)"
            autoComplete="new-password"
            minLength={8}
            value={form.password}
            onChange={handleChange}
            required
          />
          <PasswordField
            name="konfirmasi"
            placeholder="Ulangi password"
            autoComplete="new-password"
            value={form.konfirmasi}
            onChange={handleChange}
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="bb-shine flex w-full items-center justify-center gap-2 rounded-xl bg-[#050505] py-3.5 font-bold text-white shadow-lg shadow-[#00B2FF]/30 transition hover:-translate-y-0.5 hover:bg-[#00B2FF] hover:text-black hover:shadow-xl disabled:opacity-60"
          >
            {loading && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            )}
            {loading ? "Memproses..." : "Daftar"}
          </button>
        </form>

        <p className="mt-6 text-center text-slate-600">
          Sudah punya akun?{" "}
          <Link
            to="/login"
            className="font-bold text-[#0077C8] hover:underline"
          >
            Masuk
          </Link>
        </p>
      </AuthLayout>
    </>
  );
}
