import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { User } from "lucide-react";
import AuthLayout, { Field, PasswordField } from "./AuthLayout";
import { getToken, getUser, simpanSesi, halamanAwal } from "../../lib/auth";

const API = "http://localhost:5000";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Sudah login: langsung arahkan
  if (getToken() && getUser()) {
    return <Navigate to={halamanAwal(getUser().role)} replace />;
  }

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();

      if (!json.success) return setError(json.message);

      simpanSesi(json.token, json.user);
      navigate(halamanAwal(json.user.role), { replace: true });
    } catch (err) {
      console.error(err);
      setError("Gagal menghubungi server. Pastikan backend sudah berjalan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      judul="Selamat Datang Kembali!"
      subjudul="Masuk untuk melanjutkan ke akunmu."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p className="bb-pop rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
            {error}
          </p>
        )}

        <Field
          ikon={User}
          name="identifier"
          placeholder="Username atau email"
          autoComplete="username"
          value={form.identifier}
          onChange={handleChange}
          required
        />
        <PasswordField
          name="password"
          placeholder="Password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="bb-shine w-full rounded-xl bg-[#E91E8C] py-3.5 font-bold text-white shadow-lg shadow-pink-300/50 transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60"
        >
          {loading ? "Memproses..." : "Masuk"}
        </button>
      </form>

      <p className="mt-6 text-center text-slate-600">
        Belum punya akun?{" "}
        <Link
          to="/register"
          className="font-bold text-[#E91E8C] hover:underline"
        >
          Daftar sekarang
        </Link>
      </p>
      <p className="mt-3 text-center text-sm">
        <Link to="/" className="text-slate-500 hover:text-[#E91E8C]">
          &larr; Kembali ke beranda
        </Link>
      </p>
    </AuthLayout>
  );
}
