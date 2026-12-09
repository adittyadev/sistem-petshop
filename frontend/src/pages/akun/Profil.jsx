import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { getToken, getUser, simpanSesi } from "../../lib/auth";
import ModalAlamat from "../../components/ModalAlamat";

const API = "http://localhost:5000";

const input =
  "w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-[#00B2FF] focus:ring-4 focus:ring-[#00B2FF]/15 disabled:bg-slate-100 disabled:text-slate-500";

const Pesan = ({ pesan }) =>
  pesan && (
    <p
      className={`bb-pop rounded-xl px-4 py-3 text-sm font-semibold ${
        pesan.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"
      }`}
    >
      {pesan.teks}
    </p>
  );

export default function Profil() {
  const [form, setForm] = useState({ nama_lengkap: "", no_hp: "", alamat: "" });
  const [akun, setAkun] = useState({ email: "", username: "", foto: null });
  const [pesanProfil, setPesanProfil] = useState(null);
  const [simpanProfil, setSimpanProfil] = useState(false);
  const [modalAlamat, setModalAlamat] = useState(false);

  const [pw, setPw] = useState({
    password_lama: "",
    password_baru: "",
    konfirmasi: "",
  });
  const [pesanPw, setPesanPw] = useState(null);
  const [simpanPw, setSimpanPw] = useState(false);

  useEffect(() => {
    fetch(`${API}/api/saya/profil`)
      .then((res) => res.json())
      .then((json) => {
        if (!json.success)
          return setPesanProfil({ ok: false, teks: json.message });
        const p = json.data;
        setForm({
          nama_lengkap: p.nama_lengkap || "",
          no_hp: p.no_hp || "",
          alamat: p.alamat || "",
        });
        setAkun({ email: p.email, username: p.username, foto: p.foto });
      });
  }, []);

  const kirim = async (url, body) => {
    const res = await fetch(`${API}/api/saya/${url}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return res.json();
  };

  const submitProfil = async (e) => {
    e.preventDefault();
    setPesanProfil(null);
    setSimpanProfil(true);
    try {
      const json = await kirim("profil", form);
      setPesanProfil({ ok: json.success, teks: json.message });

      if (json.success) {
        // perbarui nama yang tampil di header
        simpanSesi(getToken(), {
          ...getUser(),
          nama_lengkap: json.nama_lengkap,
        });
      }
    } catch {
      setPesanProfil({ ok: false, teks: "Gagal menghubungi server" });
    } finally {
      setSimpanProfil(false);
    }
  };

  const submitPassword = async (e) => {
    e.preventDefault();
    setPesanPw(null);

    if (pw.password_baru !== pw.konfirmasi)
      return setPesanPw({ ok: false, teks: "Konfirmasi password tidak sama" });

    setSimpanPw(true);
    try {
      const json = await kirim("password", {
        password_lama: pw.password_lama,
        password_baru: pw.password_baru,
      });
      setPesanPw({ ok: json.success, teks: json.message });
      if (json.success)
        setPw({ password_lama: "", password_baru: "", konfirmasi: "" });
    } catch {
      setPesanPw({ ok: false, teks: "Gagal menghubungi server" });
    } finally {
      setSimpanPw(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-slate-900">Profil Saya</h1>
      <p className="mb-6 text-slate-600">Kelola data akunmu.</p>

      <div className="grid gap-6 md:grid-cols-2">
        <form
          onSubmit={submitProfil}
          className="space-y-4 rounded-3xl bg-white p-6 shadow-md"
        >
          <div className="flex items-center gap-4">
            {akun.foto ? (
              <img
                src={`${API}/uploads/pelanggan/${akun.foto}`}
                alt="Foto profil"
                className="h-16 w-16 rounded-full object-cover"
              />
            ) : (
              <div className="grid h-16 w-16 place-items-center rounded-full bg-[#00B2FF]/20 text-2xl">
                🐾
              </div>
            )}
            <div>
              <p className="font-bold text-slate-900">@{akun.username}</p>
              <p className="text-sm text-slate-500">{akun.email}</p>
            </div>
          </div>

          <Pesan pesan={pesanProfil} />

          <div>
            <label className="mb-1 block text-sm font-semibold">
              Nama lengkap
            </label>
            <input
              className={input}
              maxLength={100}
              value={form.nama_lengkap}
              onChange={(e) =>
                setForm({ ...form, nama_lengkap: e.target.value })
              }
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">
              Email (tidak bisa diubah)
            </label>
            <input className={input} value={akun.email} disabled />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">No. HP</label>
            <input
              className={input}
              maxLength={20}
              value={form.no_hp}
              onChange={(e) => setForm({ ...form, no_hp: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">Alamat</label>
            <div className="flex gap-2">
              <input
                className={input}
                maxLength={255}
                value={form.alamat}
                onChange={(e) => setForm({ ...form, alamat: e.target.value })}
              />
              <button
                type="button"
                onClick={() => setModalAlamat(true)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-4 font-bold text-white transition hover:bg-[#E91E8C]"
              >
                <MapPin size={18} /> Peta
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={simpanProfil}
            className="bb-shine w-full rounded-xl bg-[#E91E8C] py-3 font-bold text-white transition hover:-translate-y-0.5 disabled:opacity-60"
          >
            {simpanProfil ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </form>

        <form
          onSubmit={submitPassword}
          className="h-fit space-y-4 rounded-3xl bg-white p-6 shadow-md"
        >
          <h2 className="text-lg font-bold text-slate-900">Ganti Password</h2>

          <Pesan pesan={pesanPw} />

          <input
            type="password"
            className={input}
            placeholder="Password lama"
            autoComplete="current-password"
            value={pw.password_lama}
            onChange={(e) => setPw({ ...pw, password_lama: e.target.value })}
            required
          />
          <input
            type="password"
            className={input}
            placeholder="Password baru (minimal 8 karakter)"
            autoComplete="new-password"
            minLength={8}
            value={pw.password_baru}
            onChange={(e) => setPw({ ...pw, password_baru: e.target.value })}
            required
          />
          <input
            type="password"
            className={input}
            placeholder="Ulangi password baru"
            autoComplete="new-password"
            value={pw.konfirmasi}
            onChange={(e) => setPw({ ...pw, konfirmasi: e.target.value })}
            required
          />

          <button
            type="submit"
            disabled={simpanPw}
            className="w-full rounded-xl bg-slate-900 py-3 font-bold text-white transition hover:bg-[#E91E8C] disabled:opacity-60"
          >
            {simpanPw ? "Memproses..." : "Ganti Password"}
          </button>
        </form>
      </div>

      <ModalAlamat
        buka={modalAlamat}
        onTutup={() => setModalAlamat(false)}
        onPilih={(a) => setForm((f) => ({ ...f, alamat: a }))}
      />
    </div>
  );
}
