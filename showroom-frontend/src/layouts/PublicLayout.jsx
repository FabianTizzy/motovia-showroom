import { Link, Outlet } from "react-router-dom";
import { HOME, useAuth } from "../auth/auth";
import { SITE, waLink } from "../config/site";
import "./PublicLayout.css";

export default function PublicLayout() {
  const { user } = useAuth();
  return (
    <div className="pub">
      <header className="pub-nav">
        <Link to="/katalog" className="pub-logo"><img src="/logo-mark.png" alt="" /><span>Moto<b>Via</b></span></Link>
        <nav>
          <a href="#motor">Motor</a>
          <a href="#cabang">Cabang</a>
          <a href="#kontak">Kontak</a>
        </nav>
        <div className="pub-actions">
          {user ? (
            <Link className="pub-cta" to={HOME[user.role]}>Buka dashboard</Link>
          ) : (
            <>
              <Link className="pub-ghost" to="/login">Masuk</Link>
              <Link className="pub-cta" to="/daftar">Daftar</Link>
            </>
          )}
        </div>
      </header>

      <Outlet />

      <footer className="pub-foot">
        <div>
          <p className="pub-logo"><img src="/logo-mark.png" alt="" /><span>Moto<b>Via</b></span></p>
          <p>Showroom motor dengan layanan langsung dari kasir di setiap cabang.</p>
        </div>
        <div>
          <p className="eyebrow">Kontak</p>
          <p><a href={waLink(SITE.wa)}>{SITE.wa}</a></p>
          <p><a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
        </div>
        <div>
          <p className="eyebrow">Jam layanan</p>
          <p>{SITE.jam}</p>
          <p>Libur: {SITE.libur}</p>
        </div>
      </footer>
    </div>
  );
}