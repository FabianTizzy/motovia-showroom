import { useEffect, useState } from "react";
import DataPage from "../components/DataPage";
import { api } from "../api/client";
import { ROLES, canSee } from "../auth/auth";
import "./Pemesanan.css";
import "./Portal.css";

const COLS = [["admin", "Admin"], ["kasir", "Kasir"], ["pengguna", "Pengguna"], ["guest", "Guest"]];
const ROWS = [
  ["Dashboard", "dashboard"],
  ["Pendapatan dan grafik penjualan", "dash.revenue"],
  ["Pemesanan", "pemesanan"],
  ["Pembayaran", "pembayaran"],
  ["Pembeli", "pelanggan"],
  ["Data Motor", "motor"],
  ["Supplier", "supplier"],
  ["Cabang", "cabang"],
  ["Data Kasir", "kasir"],
  ["Akun & Role", "role"],
  ["Pesanan Saya", "pesananSaya"],
  ["Pembayaran Saya", "pembayaranSaya"],
];

const columns = [
  { key: "username", label: "Username", strong: true },
  { key: "nama", label: "Nama" },
  { key: "role", label: "Role", render: (r) => ROLES[r.role].label },
  { key: "tertaut", label: "Terhubung ke" },
];

function Matrix() {
  const mark = (ok) => <td className={`c ${ok ? "yes" : "no"}`}>{ok ? "✓" : "–"}</td>;
  return (
    <>
      <div className="card">
        <div className="table-wrap">
          <table className="matrix">
            <thead>
              <tr><th>Halaman atau fitur</th>{COLS.map(([, l]) => <th key={l} className="c">{l}</th>)}</tr>
            </thead>
            <tbody>
              {ROWS.map(([label, key]) => (
                <tr key={key}>
                  <td>{label}</td>
                  {COLS.map(([role]) => <FragmentCell key={role} ok={canSee(role, key)} mark={mark} />)}
                </tr>
              ))}
              <tr>
                <td>Katalog motor dan info cabang (publik)</td>
                {COLS.map(([role]) => <FragmentCell key={role} ok mark={mark} />)}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <p className="notice" style={{ marginTop: 16 }}>
        Tabel ini hanya untuk dibaca. Aturannya sekarang ada di kode aplikasi, dan nanti dijaga juga oleh backend dari tabel Role_Permission.
      </p>
    </>
  );
}
const FragmentCell = ({ ok, mark }) => mark(ok);

export default function AkunRole() {
  const [tab, setTab] = useState("akun");
  const [buyers, setBuyers] = useState([]);
  const loadBuyers = () => api.accountBuyers().then(setBuyers);
  useEffect(() => { loadBuyers(); }, []);

  const fields = [
    { name: "username", label: "Username", required: true, keyField: true },
    { name: "email_pembeli", label: "Pembeli (untuk akun Pengguna)", type: "select", options: buyers, required: true, createOnly: true },
    { name: "password", label: "Password (min. 6 karakter)", type: "password", required: true, createOnly: true },
    { name: "password_baru", label: "Password baru (min. 6 karakter)", type: "password", required: true, editOnly: true },
  ];

  const save = async (v, row) => { await api.saveAkun(v, row); loadBuyers(); };
  const remove = async (row) => { await api.deleteAkun(row); loadBuyers(); };

  return (
    <div>
      <div className="page-head">
        <div><h1 className="display hero">Akun &amp; <em>role</em></h1></div>
      </div>

      <div className="chips" style={{ marginBottom: 16 }}>
        <button className={`chip ${tab === "akun" ? "on" : ""}`} onClick={() => setTab("akun")}>Akun</button>
        <button className={`chip ${tab === "hak" ? "on" : ""}`} onClick={() => setTab("hak")}>Hak akses</button>
      </div>

      {tab === "akun" ? (
        <>
          <p className="notice">Akun Kasir dibuat otomatis lewat menu Data Kasir. Di sini kamu membuat akun Pengguna dari data pembeli, serta mengganti password dan menghapus akun.</p>
          <DataPage
            heading={null} singular="akun" columns={columns} fields={fields}
            rowKey={(r) => r.id_user}
            load={api.accounts} onSave={save} onDelete={remove}
          />
        </>
      ) : <Matrix />}
    </div>
  );
}