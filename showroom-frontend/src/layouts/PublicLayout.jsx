import { Link, Outlet } from "react-router-dom";
import { HOME, useAuth } from "../auth/auth";
import "./PublicLayout.css";

export default function PublicLayout() {
  const { user } = useAuth();
  return (
    <div className="pub">
      <header className="pub-nav">
        <Link to="/katalog" className="pub-logo"><span>M</span>MotoVia</Link>
        <nav>
          <a href="#motor">Motor</a>
          <a href="#cabang">Cabang</a>
        </nav>
        <Link className="pub-cta" to={user ? HOME[user.role] : "/login"}>{user ? "Buka dashboard" : "Masuk"}</Link>
      </header>
      <Outlet />
      <footer className="pub-foot">© MotoVia Showroom Motor</footer>
    </div>
  );
}