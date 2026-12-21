import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { HOME, useAuth } from "../auth/auth";
import AuthSide from "../components/AuthSide";
import PasswordInput from "../components/PasswordInput";
import "./Login.css";

const DEMO = [
  { label: "Admin", username: "admin", password: "admin123" },
  { label: "Kasir", username: "andi", password: "kasir123" },
  { label: "Pengguna", username: "budiono", password: "pengguna123" },
];

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={HOME[user.role]} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const u = await login(username, password);
      navigate(HOME[u.role], { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login">
      <AuthSide title="Kelola penjualan showroom" dim="dalam satu tempat." />
      <main className="login-main">
        <form className="login-form" onSubmit={submit}>
          <h2 className="display">Masuk</h2>
          <p className="muted">Gunakan akun MotoVia kamu.</p>

          <label>Username
            <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
          </label>
          <label>Password
            <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </label>

          {error && <p className="login-error" role="alert">{error}</p>}
          <button className="login-btn" disabled={loading}>{loading ? "Memeriksa..." : "Masuk"}</button>

          <p className="alt">Belum punya akun? <Link to="/daftar">Daftar</Link></p>

          <div className="demo">
            <span>Akun contoh (data tiruan):</span>
            <div>
              {DEMO.map((d) => (
                <button type="button" key={d.label} onClick={() => { setUsername(d.username); setPassword(d.password); }}>{d.label}</button>
              ))}
            </div>
          </div>
          <Link className="back" to="/katalog">← Lihat katalog motor</Link>
        </form>
      </main>
    </div>
  );
}