import { createContext, useContext, useState } from "react";
import { api } from "../api/client";

export const ROLES = {
  admin: { label: "Admin" },
  kasir: { label: "Kasir" },
  pengguna: { label: "Pengguna" },
};

export const HOME = { admin: "/dashboard", kasir: "/dashboard", pengguna: "/pesanan-saya" };

// Siapa boleh membuka menu/halaman apa. Guest (belum login) hanya bisa ke halaman publik.
const ACCESS = {
  dashboard: ["admin", "kasir"],
  motor: ["admin"],
  supplier: ["admin"],
  cabang: ["admin"],
  kasir: ["admin"],
  pelanggan: ["admin", "kasir"],
  pemesanan: ["admin", "kasir"],
  pembayaran: ["admin", "kasir"],
  role: ["admin"],
  pesananSaya: ["pengguna"],
  pembayaranSaya: ["pengguna"],
  "dash.revenue": ["admin"],
  "dash.chart": ["admin"],
};

export const canSee = (role, key) => (ACCESS[key] || []).includes(role);

const AuthContext = createContext(null);
const KEY = "motovia-session";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };

export function AuthProvider({ children }) {
  const [session, setSession] = useState(load);
  const user = session?.user ?? null;

  const start = (s) => {
    localStorage.setItem(KEY, JSON.stringify(s));
    setSession(s);
    return s.user;
  };

  const login = async (username, password) => start(await api.login(username, password));
  const register = async (data) => start(await api.register(data));
  const logout = () => { localStorage.removeItem(KEY); setSession(null); };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, can: (k) => !!user && canSee(user.role, k) }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);