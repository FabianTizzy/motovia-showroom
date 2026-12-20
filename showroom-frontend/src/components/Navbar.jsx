import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/auth";
import Icon from "./Icon";
import "./Navbar.css";

export default function Navbar({ onMenu }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const keluar = () => { logout(); navigate("/login", { replace: true }); };
  return (
    <header className="navbar">
      <button className="icon-btn menu-toggle" onClick={onMenu} aria-label="Buka menu">
        <Icon name="menu" />
      </button>

      <label className="search">
        <Icon name="search" size={16} />
        <input placeholder="Cari motor, pembeli, atau no. pesanan" />
      </label>

      <div className="navbar-right">
        <button className="icon-btn" aria-label="Notifikasi">
          <Icon name="bell" />
          <i className="dot" />
        </button>
        <button className="logout" onClick={keluar}>
          <Icon name="logout" size={16} /> Keluar
        </button>
      </div>
    </header>
  );
}
