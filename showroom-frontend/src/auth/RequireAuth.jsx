import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./auth";

export function Forbidden() {
  return (
    <div className="info-card">
      <h2>Akses ditolak</h2>
      <p>Role kamu tidak punya izin untuk membuka halaman ini.</p>
    </div>
  );
}

// Tanpa `access`: cukup sudah login. Dengan `access`: role harus punya izin itu.
export default function RequireAuth({ access }) {
  const { user, can } = useAuth();
  const loc = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: loc }} />;
  if (access && !can(access)) return <Forbidden />;
  return <Outlet />;
}
