import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { User, Mail, AtSign, Phone, MapPin } from "lucide-react";
import Swal from "sweetalert2";
import AuthLayout, { Field, PasswordField } from "./AuthLayout";
import { getToken, getUser } from "../../lib/auth";
import ModalAlamat from "../../components/ModalAlamat";

const API = "http://localhost:5000";
const JEDA_KIRIM_ULANG = 60; // detik

// Aturan password: minimal 8 karakter, ada huruf besar, huruf kecil, angka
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
  const [tahap, setTahap] = useState("form"); // "form" | "otp"
  const [otp, setOtp] = useState("");
  const [detik, setDetik] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [modalAlamat, setModalAlamat] = useState(false);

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

  const errorPassword = form.password ? cekPassword(form.password) : "";
  const errorKonfirmasi =
    form.konfirmasi && form.konfirmasi !== form.password
      ? "Konfirmasi password tidak sama"
      : "";

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // Tahap 1: kirim data, backend mengirim OTP ke email
  const handleDaftar = async (e) => {
    e.preventDefault();
    setError("");

    if (cekPassword(form.password) || form.password !== form.konfirmasi) return;

    setLoading(true);
    try {
      const { konfirmasi, ...data } = form;
      const json = await post("register", data);

      if (!json.success) {
        setError(json.message);
        return;
      }
      setOtp("");
      setDetik(JEDA_KIRIM_ULANG);
      setTahap("otp");
    } catch (err) {
      console.error(err);
      setError("Gagal menghubungi server. Pastikan backend sudah berjalan.");
    } finally {
      setLoading(false);
    }
  };

  // Tahap 2: verifikasi OTP, lalu ke halaman login
  const handleVerifikasi = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const json = await post("verifikasi-otp", { email: form.email, otp });

      if (!json.success) {
        setError(json.message);
        return;
      }
      await Swal.fire({
        icon: "success",
        title: "Akun berhasil dibuat",
        text: "Silakan login dengan akun kamu.",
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

  const kirimUlang = async () => {
    setError("");
    try {
      const json = await post("kirim-ulang-otp", { email: form.email });
      if (!json.success) {
        setError(json.message);
        return;
      }
      setOtp("");
      setDetik(JEDA_KIRIM_ULANG);
      Swal.fire({
        toast: true,
        position: "top",
        icon: "success",
        title: "Kode baru sudah dikirim",
        showConfirmButton: false,
        timer: 2000,
      });
    } catch {
      setError("Gagal menghubungi server.");
    }
  };

  const pesanError = error && (
    <p className="bb-pop rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
      {error}
    </p>
  );

  // ---------- Tahap OTP ----------
  if (tahap === "otp") {
    return (
      <AuthLayout
        judul="Verifikasi Email"
        subjudul={`Kami mengirim kode 6 digit ke ${form.email}. Masukkan kode tersebut untuk menyelesaikan pendaftaran.`}
      >
        <form onSubmit={handleVerifikasi} className="space-y-4">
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

          <button
            type="submit"
            disabled={loading || otp.length !== 6}
            className={kelasTombol}
          >
            {loading && <Spinner />}
            {loading ? "Memverifikasi..." : "Verifikasi"}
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
              setTahap("form");
              setError("");
            }}
            className="text-slate-500 hover:text-[#0077C8]"
          >
            &larr; Ubah data pendaftaran
          </button>
        </p>
      </AuthLayout>
    );
  }

  return (
    <>
      <AuthLayout
        judul="Buat Akun Baru"
        subjudul="Daftar gratis dan nikmati layanan BigBoss Petshop."
      >
        <form onSubmit={handleDaftar} className="space-y-4">
          {pesanError}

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
          <div className="flex gap-2">
            <div className="min-w-0 flex-1">
              <Field
                ikon={MapPin}
                name="alamat"
                placeholder="Alamat (opsional)"
                maxLength={255}
                value={form.alamat}
                onChange={handleChange}
              />
            </div>
            <button
              type="button"
              onClick={() => setModalAlamat(true)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#050505] px-4 font-bold text-white transition hover:bg-[#00B2FF] hover:text-black"
            >
              <MapPin size={18} /> Peta
            </button>
          </div>

          <div>
            <PasswordField
              name="password"
              placeholder="Password (huruf besar, kecil, angka)"
              autoComplete="new-password"
              value={form.password}
              onChange={handleChange}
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
              placeholder="Ulangi password"
              autoComplete="new-password"
              value={form.konfirmasi}
              onChange={handleChange}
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
            disabled={loading || !!errorPassword || !!errorKonfirmasi}
            className={kelasTombol}
          >
            {loading && <Spinner />}
            {loading ? "Mengirim kode..." : "Daftar"}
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

      <ModalAlamat
        buka={modalAlamat}
        onTutup={() => setModalAlamat(false)}
        onPilih={(a) => setForm((f) => ({ ...f, alamat: a }))}
      />
    </>
  );
}
