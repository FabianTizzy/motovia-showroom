import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { HOME, useAuth } from "../auth/auth";
import Icon from "../components/Icon";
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
  const [showPw, setShowPw] = useState(false);
  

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
      <aside className="login-side">
        <div className="login-logo"><span>M</span>MotoVia</div>
        <h1>Kelola penjualan showroom dalam satu tempat.</h1>
        <p>Pemesanan, pembayaran, dan laporan penjualan semua cabang.</p>
      </aside>

      <main className="login-main">
        <form className="login-form" onSubmit={submit}>
          <h2>Masuk</h2>
          <p className="muted">Gunakan akun MotoVia kamu.</p>

          <label>Username
            <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
          </label>
          <label>Password
            <div className="pw">
  <input
    type={showPw ? "text" : "password"}
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    autoComplete="current-password"
    required
  />
  <button
    type="button"
    className="pw-toggle"
    onClick={() => setShowPw((v) => !v)}
    aria-label={showPw ? "Sembunyikan password" : "Tampilkan password"}
    aria-pressed={showPw}
  >
    <Icon name={showPw ? "eyeOff" : "eye"} size={18} />
  </button>

</div>
          </label>
          {error && <p className="login-error" role="alert">{error}</p>}
          <button className="login-btn" disabled={loading}>{loading ? "Memeriksa..." : "Masuk"}</button>

          <div className="demo">
            <span>Akun contoh (data tiruan):</span>
            <div>
              {DEMO.map((d) => (
                <button type="button" key={d.label} onClick={() => { setUsername(d.username); setPassword(d.password); }}>{d.label}</button>
              ))}
            </div>
          </div>          
          <div className="demo">
            {/* ...isi lama tetap... */}
          </div>

          <Link className="back" to="/katalog">← Lihat katalog motor</Link>
        </form>
      </main>
    </div>
  );
}
