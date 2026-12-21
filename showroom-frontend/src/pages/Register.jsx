import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { HOME, useAuth } from "../auth/auth";
import AuthSide from "../components/AuthSide";
import PasswordInput from "../components/PasswordInput";
import "./Login.css";

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [v, setV] = useState({ nama_pembeli: "", email_pembeli: "", alamat_pembeli: "", username: "", password: "", konfirmasi: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });

  if (user) return <Navigate to={HOME[user.role]} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (v.password !== v.konfirmasi) return setError("Konfirmasi password tidak sama");
    setLoading(true);
    try {
      const { konfirmasi, ...body } = v; // eslint-disable-line no-unused-vars
      const u = await register(body);
      navigate(HOME[u.role], { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login">
      <AuthSide title="Buat akun untuk melihat" dim="pesanan dan pembayaranmu." />
      <main className="login-main">
        <form className="login-form" onSubmit={submit}>
          <h2 className="display">Daftar</h2>
          <p className="muted">Akun ini untuk memantau pesanan dan pembayaran. Pembelian tetap dilayani kasir di showroom.</p>

          <label>Nama lengkap
            <input value={v.nama_pembeli} onChange={set("nama_pembeli")} autoComplete="name" required />
          </label>
          <label>Email
            <input type="email" value={v.email_pembeli} onChange={set("email_pembeli")} autoComplete="email" required />
          </label>
          <label>Alamat (opsional)
            <input value={v.alamat_pembeli} onChange={set("alamat_pembeli")} autoComplete="street-address" />
          </label>
          <label>Username
            <input value={v.username} onChange={set("username")} autoComplete="username" required />
          </label>
          <label>Password (min. 6 karakter)
            <PasswordInput value={v.password} onChange={set("password")} autoComplete="new-password" minLength={6} />
          </label>
          <label>Ulangi password
            <PasswordInput value={v.konfirmasi} onChange={set("konfirmasi")} autoComplete="new-password" minLength={6} />
          </label>

          {error && <p className="login-error" role="alert">{error}</p>}
          <button className="login-btn" disabled={loading}>{loading ? "Membuat akun..." : "Buat akun"}</button>
          <p className="alt">Sudah punya akun? <Link to="/login">Masuk</Link></p>
        </form>
      </main>
    </div>
  );
}