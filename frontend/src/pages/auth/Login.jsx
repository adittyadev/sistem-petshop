import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { User, PawPrint } from "lucide-react";
import AuthLayout, { Field, PasswordField } from "./AuthLayout";
import { getToken, getUser, simpanSesi, halamanAwal } from "../../lib/auth";

const API = "http://localhost:5000";
const DURASI_LOADING = 1800; // ms

function LoadingMasuk({ nama }) {
  const [mulai, setMulai] = useState(false);

  // Memicu animasi progress bar dari 0% ke 100%
  useEffect(() => {
    const t = setTimeout(() => setMulai(true), 50);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-[#050505] px-6">
      {/* Latar */}
      <div className="bb-blob pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-[#00B2FF]/30 blur-3xl" />
      <div
        className="bb-blob pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-[#0066FF]/30 blur-3xl"
        style={{ animationDelay: "-6s" }}
      />

      <div className="relative w-full max-w-xs text-center">
        {/* Ikon */}
        <div className="relative mx-auto grid h-24 w-24 place-items-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-[#00B2FF]/30" />
          <span className="absolute inset-0 animate-spin rounded-full border-4 border-white/10 border-t-[#00B2FF] [animation-duration:1.1s]" />
          <PawPrint size={38} className="animate-bounce text-[#00B2FF]" />
        </div>

        <h2 className="bb-heading mt-8 text-2xl font-extrabold text-white">
          Selamat datang{nama ? `, ${nama}` : ""}!
        </h2>
        <p className="mt-2 text-sm font-semibold text-slate-400">
          Menyiapkan halamanmu...
        </p>

        {/* Progress bar */}
        <div className="mt-6 h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-[#00B2FF] shadow-[0_0_12px_#00B2FF] ease-out"
            style={{
              width: mulai ? "100%" : "0%",
              transitionProperty: "width",
              transitionDuration: `${DURASI_LOADING}ms`,
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [pindah, setPindah] = useState(false);
  const [nama, setNama] = useState("");

  // Sudah login: langsung arahkan (kecuali sedang animasi loading setelah submit)
  if (!pindah && getToken() && getUser()) {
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

      if (!json.success) {
        setError(json.message);
        setLoading(false);
        return;
      }

      // Tampilkan loading dulu, baru pindah halaman
      setNama(json.user.nama_lengkap?.split(" ")[0] || "");
      setPindah(true);
      simpanSesi(json.token, json.user);

      await new Promise((r) => setTimeout(r, DURASI_LOADING));
      navigate(halamanAwal(json.user.role), { replace: true });
    } catch (err) {
      console.error(err);
      setError("Gagal menghubungi server. Pastikan backend sudah berjalan.");
      setLoading(false);
    }
  };

  return (
    <>
      {pindah && <LoadingMasuk nama={nama} />}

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
            className="bb-shine flex w-full items-center justify-center gap-2 rounded-xl bg-[#050505] py-3.5 font-bold text-white shadow-lg shadow-[#00B2FF]/30 transition hover:-translate-y-0.5 hover:bg-[#00B2FF] hover:text-black hover:shadow-xl disabled:opacity-60"
          >
            {loading && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            )}
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <p className="mt-6 text-center text-slate-600">
          Belum punya akun?{" "}
          <Link
            to="/register"
            className="font-bold text-[#0077C8] hover:underline"
          >
            Daftar sekarang
          </Link>
        </p>
        <p className="mt-3 text-center text-sm">
          <Link to="/" className="text-slate-500 hover:text-[#0077C8]">
            &larr; Kembali ke beranda
          </Link>
        </p>
      </AuthLayout>
    </>
  );
}
