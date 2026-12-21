import { NavLink } from "react-router-dom";
import { ROLES, useAuth } from "../auth/auth";
import Icon from "./Icon";
import "./Sidebar.css";

const MENU = [
  { title: "Utama", items: [{ key: "dashboard", name: "Dashboard", path: "/dashboard" }] },
  {
    title: "Data",
    items: [
      { key: "motor", name: "Data Motor", path: "/motor" },
      { key: "supplier", name: "Supplier", path: "/supplier" },
      { key: "cabang", name: "Cabang", path: "/cabang" },
      { key: "kasir", name: "Data Kasir", path: "/kasir" },
      { key: "pelanggan", name: "Pembeli", path: "/pelanggan", icon: "pembeli" },
    ],
  },
  {
    title: "Transaksi",
    items: [
      { key: "pemesanan", name: "Pemesanan", path: "/pemesanan" },
      { key: "pembayaran", name: "Pembayaran", path: "/pembayaran" },
      { key: "pesananSaya", name: "Pesanan Saya", path: "/pesanan-saya", icon: "pemesanan" },
      { key: "pembayaranSaya", name: "Pembayaran Saya", path: "/pembayaran-saya", icon: "pembayaran" },
    ],
  },
  { title: "Pengaturan", items: [{ key: "role", name: "Akun & Role", path: "/role" }] },
];

export default function Sidebar({ open, onClose }) {
  const { can, user } = useAuth();
  const groups = MENU.map((g) => ({ ...g, items: g.items.filter((i) => can(i.key)) })).filter((g) => g.items.length);

  return (
    <>
      <div className={`sidebar-scrim ${open ? "show" : ""}`} onClick={onClose} />
      <aside className={`sidebar ${open ? "open" : ""}`}>
          <div className="sidebar-brand">
          <img className="brand-img" src="/logo-mark.png" alt="" />
          <div>
            <strong>MotoVia</strong>
            <small>Showroom Motor</small>
          </div>
        </div>

        <nav className="sidebar-menu">
          {groups.map((g) => (
            <div className="menu-group" key={g.title}>
              <p className="menu-title">{g.title}</p>
              {g.items.map((i) => (
                <NavLink key={i.key} to={i.path} onClick={onClose}
                  className={({ isActive }) => (isActive ? "menu-link active" : "menu-link")}>
                  <Icon name={i.icon || i.key} />
                  <span>{i.name}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-user">
          <div className="avatar">{user.nama[0]}</div>
          <div>
            <strong>{user.nama}</strong>
            <small>{ROLES[user.role].label}</small>
          </div>
        </div>
      </aside>
    </>
  );
  
}
