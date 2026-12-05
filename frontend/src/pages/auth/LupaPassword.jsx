import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Mail } from "lucide-react";
import Swal from "sweetalert2";
import AuthLayout, { Field, PasswordField } from "./AuthLayout";
import { getToken, getUser } from "../../lib/auth";

const API = "http://localhost:5000";
const JEDA_KIRIM_ULANG = 60; // detik

const cekPassword = (p) => {
  if (p.length < 8) return "Password minimal 8 karakter";
  if (!/[a-z]/.test(p)) return "Password harus mengandung huruf kecil";
  if (!/[A-Z]/.test(p)) return "Password harus mengandung huruf besar";
  if (!/\d/.test(p)) return "Password harus mengandung angka";
  return "";
};

const post = async (path, body) => {
  const res = await fetch(`${API}/api/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
};

const kelasTombol =
  "bb-shine flex w-full items-center justify-center gap-2 rounded-xl bg-[#050505] py-3.5 font-bold text-white shadow-lg shadow-[#00B2FF]/30 transition hover:-translate-y-0.5 hover:bg-[#00B2FF] hover:text-black hover:shadow-xl disabled:opacity-60";

const Spinner = () => (
  <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
);

export default function LupaPassword() {
  const navigate = useNavigate();
  const [tahap, setTahap] = useState("email"); // "email" | "reset"
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [konfirmasi, setKonfirmasi] = useState("");
  const [detik, setDetik] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Hitung mundur tombol kirim ulang
  useEffect(() => {
    if (detik <= 0) return;
    const t = setTimeout(() => setDetik((d) => d - 1), 1000);
    return () => clearTimeout(t);
  }, [detik]);

  // Sudah login: arahkan ke beranda
  if (getToken() && getUser()) {
    return <Navigate to="/" replace />;
  }

  const errorPassword = password ? cekPassword(password) : "";
  const errorKonfirmasi =
    konfirmasi && konfirmasi !== password
      ? "Konfirmasi password tidak sama"
      : "";

  // Minta kode ke backend. Mengembalikan true jika berhasil.
  const mintaKode = async () => {
    try {
      const json = await post("lupa-password", { email });
      if (!json.success) {
        setError(json.message);
        return false;
      }
      setOtp("");
      setDetik(JEDA_KIRIM_ULANG);
      return true;
    } catch (err) {
      console.error(err);
      setError("Gagal menghubungi server. Pastikan backend sudah berjalan.");
      return false;
    }
  };

  const handleKirimKode = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    if (await mintaKode()) setTahap("reset");
    setLoading(false);
  };

  const kirimUlang = async () => {
    setError("");
    if (await mintaKode()) {
      Swal.fire({
        toast: true,
        position: "top",
        icon: "success",
        title: "Kode baru sudah dikirim",
        showConfirmButton: false,
        timer: 2000,
      });
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError("");

    if (cekPassword(password) || password !== konfirmasi) return;

    setLoading(true);
    try {
      const json = await post("reset-password", { email, otp, password });

      if (!json.success) {
        setError(json.message);
        return;
      }
      await Swal.fire({
        icon: "success",
        title: "Password berhasil diubah",
        text: "Silakan login dengan password baru.",
        confirmButtonText: "Ke halaman login",
        confirmButtonColor: "#00B2FF",
      });
      navigate("/login", { replace: true });
    } catch (err) {
      console.error(err);
      setError("Gagal menghubungi server. Pastikan backend sudah berjalan.");
    } finally {
      setLoading(false);
    }
  };

  const pesanError = error && (
    <p className="bb-pop rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
      {error}
    </p>
  );

  // ---------- Tahap 2: OTP + password baru ----------
  if (tahap === "reset") {
    return (
      <AuthLayout
        judul="Atur Password Baru"
        subjudul={`Jika ${email} terdaftar, kami mengirim kode 6 digit ke email tersebut.`}
      >
        <form onSubmit={handleReset} className="space-y-4">
          {pesanError}

          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            autoFocus
            required
            placeholder="000000"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            className="w-full rounded-xl border-2 border-slate-200 bg-white py-3.5 text-center text-2xl font-extrabold tracking-[0.5em] outline-none transition focus:border-[#00B2FF] focus:ring-4 focus:ring-[#00B2FF]/20"
          />

          <div>
            <PasswordField
              name="password"
              placeholder="Password baru (huruf besar, kecil, angka)"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {errorPassword && (
              <p className="bb-pop mt-1.5 pl-1 text-xs font-semibold text-red-600">
                {errorPassword}
              </p>
            )}
          </div>

          <div>
            <PasswordField
              name="konfirmasi"
              placeholder="Ulangi password baru"
              autoComplete="new-password"
              value={konfirmasi}
              onChange={(e) => setKonfirmasi(e.target.value)}
              required
            />
            {errorKonfirmasi && (
              <p className="bb-pop mt-1.5 pl-1 text-xs font-semibold text-red-600">
                {errorKonfirmasi}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={
              loading ||
              otp.length !== 6 ||
              !!errorPassword ||
              !!errorKonfirmasi
            }
            className={kelasTombol}
          >
            {loading && <Spinner />}
            {loading ? "Menyimpan..." : "Ubah Password"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Tidak menerima kode?{" "}
          {detik > 0 ? (
            <span className="font-semibold text-slate-400">
              Kirim ulang dalam {detik} detik
            </span>
          ) : (
            <button
              type="button"
              onClick={kirimUlang}
              className="font-bold text-[#0077C8] hover:underline"
            >
              Kirim ulang kode
            </button>
          )}
        </p>
        <p className="mt-3 text-center text-sm">
          <button
            type="button"
            onClick={() => {
              setTahap("email");
              setError("");
            }}
            className="text-slate-500 hover:text-[#0077C8]"
          >
            &larr; Ganti email
          </button>
        </p>
      </AuthLayout>
    );
  }

  // ---------- Tahap 1: masukkan email ----------
  return (
    <AuthLayout
      judul="Lupa Password?"
      subjudul="Masukkan email akunmu, kami akan mengirim kode verifikasi."
    >
      <form onSubmit={handleKirimKode} className="space-y-4">
        {pesanError}

        <Field
          ikon={Mail}
          type="email"
          name="email"
          placeholder="Email"
          maxLength={100}
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <button type="submit" disabled={loading} className={kelasTombol}>
          {loading && <Spinner />}
          {loading ? "Mengirim kode..." : "Kirim Kode"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm">
        <Link to="/login" className="text-slate-500 hover:text-[#0077C8]">
          &larr; Kembali ke login
        </Link>
      </p>
    </AuthLayout>
  );
}
