import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Katalog from "./pages/Katalog";
import Dashboard from "./pages/Dashboard";
import Pemesanan from "./pages/Pemesanan";
import Pembayaran from "./pages/Pembayaran";
import DataMotor from "./pages/DataMotor";
import DataKasir from "./pages/DataKasir";
import DataPembeli from "./pages/DataPembeli";
import DataSupplier from "./pages/DataSupplier";
import DataCabang from "./pages/DataCabang";
import PesananSaya from "./pages/PesananSaya";
import PembayaranSaya from "./pages/PembayaranSaya";
import AkunRole from "./pages/AkunRole";
import AdminLayout from "./layouts/AdminLayout";
import PublicLayout from "./layouts/PublicLayout";
import RequireAuth from "./auth/RequireAuth";
import { AuthProvider, HOME, useAuth } from "./auth/auth";
import Register from "./pages/Register";

// [kunci akses, alamat, halaman]. Kunci akses menentukan role mana yang boleh masuk (lihat auth.jsx).
const PROTECTED = [
  ["dashboard", "/dashboard", Dashboard],
  ["pemesanan", "/pemesanan", Pemesanan],
  ["pembayaran", "/pembayaran", Pembayaran],
  ["pelanggan", "/pelanggan", DataPembeli],
  ["motor", "/motor", DataMotor],
  ["supplier", "/supplier", DataSupplier],
  ["cabang", "/cabang", DataCabang],
  ["kasir", "/kasir", DataKasir],
  ["role", "/role", AkunRole],
  ["pesananSaya", "/pesanan-saya", PesananSaya],
  ["pembayaranSaya", "/pembayaran-saya", PembayaranSaya],
];

function Home() {
  const { user } = useAuth();
  return <Navigate to={user ? HOME[user.role] : "/katalog"} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
          <Route path="/katalog" element={<Katalog />} />
            <Route path="/daftar" element={<Register />} />
          </Route>
          <Route path="/login" element={<Login />} />
          <Route element={<RequireAuth />}>
            <Route element={<AdminLayout />}>
              {PROTECTED.map(([key, path, Page]) => (
                <Route key={key} element={<RequireAuth access={key} />}>
                  <Route path={path} element={<Page />} />
                </Route>
              ))}
            </Route>
          </Route>
          <Route path="*" element={<Home />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}