import mock from "./mock";

// Ganti ke false saat backend sudah siap. Alamat server diatur lewat VITE_API_URL di file .env.
const USE_MOCK = true;
const BASE = import.meta.env.VITE_API_URL || "/api";

async function http(path, { method = "GET", body } = {}) {
  let token = null;
  try { token = JSON.parse(localStorage.getItem("motovia-session"))?.token; } catch { /* abaikan */ }
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || "Terjadi kesalahan"), { status: res.status, errors: data.errors });
  return data;
}

const real = {
  login: (username, password) => http("/auth/login", { method: "POST", body: { username, password } }),
  summary: (p) => http(`/dashboard/summary?period=${p}`),
  sales: (p) => http(`/dashboard/sales?period=${p}`),
  salesByCabang: (p) => http(`/dashboard/sales-by-cabang?period=${p}`),
  topProducts: () => http("/dashboard/top-products?limit=4"),
  recentOrders: () => http("/dashboard/recent-orders?limit=5"),
  orders: (params) => http(`/pemesanan?${new URLSearchParams(params)}`),
  order: (id) => http(`/pemesanan/${id}`),
  addPayment: (body) => http("/pembayaran", { method: "POST", body }),
  motors: () => http("/motor?limit=100").then((r) => r.data),
  buyers: () => http("/pembeli?limit=100").then((r) => r.data),
  addBuyer: (body) => http("/pembeli", { method: "POST", body }),
  cashiers: () => http("/kasir?limit=100").then((r) => r.data),
  createOrder: (body) => http("/pemesanan", { method: "POST", body }),
  deleteOrder: (id) => http(`/pemesanan/${id}`, { method: "DELETE" }),
  payments: () => http("/pembayaran?limit=100").then((r) => r.data),
  branches: () => http("/cabang?limit=100").then((r) => r.data.map((c) => c.cabang_showroom)),
  saveMotor: (v, row) =>
    row
      ? http(`/motor/${encodeURIComponent(row.merek)}/${encodeURIComponent(row.model)}`, { method: "PUT", body: { harga_satuan: v.harga_satuan } })
      : http("/motor", { method: "POST", body: v }),
  deleteMotor: (row) => http(`/motor/${encodeURIComponent(row.merek)}/${encodeURIComponent(row.model)}`, { method: "DELETE" }),
  saveKasir: (v, row) =>
    row
      ? http(`/kasir/${row.id_karyawan}`, { method: "PUT", body: { nama_kasir: v.nama_kasir, cabang_showroom: v.cabang_showroom } })
      : http("/kasir", { method: "POST", body: v }),
  deleteKasir: (row) => http(`/kasir/${row.id_karyawan}`, { method: "DELETE" }),
  savePembeli: (v, row) =>
    row
      ? http(`/pembeli/${encodeURIComponent(row.email_pembeli)}`, { method: "PUT", body: { nama_pembeli: v.nama_pembeli, alamat_pembeli: v.alamat_pembeli } })
      : http("/pembeli", { method: "POST", body: v }),
  deletePembeli: (row) => http(`/pembeli/${encodeURIComponent(row.email_pembeli)}`, { method: "DELETE" }),
  suppliers: () => http("/supplier?limit=100").then((r) => r.data),
  saveSupplier: (v, row) =>
    row
      ? http(`/supplier/${row.id_supplier}`, { method: "PUT", body: { nama_supplier: v.nama_supplier, alamat_supplier: v.alamat_supplier, no_telepon: v.no_telepon } })
      : http("/supplier", { method: "POST", body: v }),
  deleteSupplier: (row) => http(`/supplier/${row.id_supplier}`, { method: "DELETE" }),
  cabangList: () => http("/cabang?limit=100").then((r) => r.data),
  saveCabang: (v, row) =>
    row
      ? http(`/cabang/${encodeURIComponent(row.cabang_showroom)}`, { method: "PUT", body: { alamat_showroom: v.alamat_showroom } })
      : http("/cabang", { method: "POST", body: v }),
  deleteCabang: (row) => http(`/cabang/${encodeURIComponent(row.cabang_showroom)}`, { method: "DELETE" }),
    publicMotors: () => http("/public/motor"),
  publicCabang: () => http("/public/cabang"),
  accounts: () => http("/akun?limit=100").then((r) => r.data),
  accountBuyers: () => http("/pembeli?tanpa_akun=1&limit=100").then((r) => r.data.map((b) => b.email_pembeli)),
  saveAkun: (v, row) =>
    row
      ? http(`/akun/${row.id_user}`, { method: "PUT", body: { password_baru: v.password_baru } })
      : http("/akun", { method: "POST", body: { username: v.username, password: v.password, email_pembeli: v.email_pembeli } }),
  deleteAkun: (row) => http(`/akun/${row.id_user}`, { method: "DELETE" }),
    register: (body) => http("/auth/register", { method: "POST", body }),
};


export const api = USE_MOCK ? mock : real;
