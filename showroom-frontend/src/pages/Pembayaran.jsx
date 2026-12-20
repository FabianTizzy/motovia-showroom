import { useEffect, useState } from "react";
import { api } from "../api/client";
import "./Dashboard.css";
import "./Pemesanan.css";

const METODE = ["Semua", "Tunai", "Transfer"];
const nf = (n) => n.toLocaleString("id-ID", { maximumFractionDigits: 1 });
const rp = (n) => "Rp" + new Intl.NumberFormat("id-ID").format(n);
const short = (n) => (n >= 1e9 ? `Rp${nf(n / 1e9)} M` : `Rp${nf(n / 1e6)} Jt`);
const tgl = (d) => new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

export default function Pembayaran() {
  const [rows, setRows] = useState(null);
  const [metode, setMetode] = useState("Semua");
  const [q, setQ] = useState("");
  useEffect(() => { api.payments().then(setRows); }, []);

  const t = q.trim().toLowerCase();
  const shown = (rows || []).filter(
    (p) =>
      (metode === "Semua" || p.metode_pembayaran === metode) &&
      (!t || `${p.nama_pembeli} ${p.ringkasan_motor} po-${p.id_pemesanan} ${p.id_pembayaran}`.toLowerCase().includes(t))
  );
  const total = shown.reduce((a, p) => a + p.nominal_pembayaran, 0);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="display hero">Daftar <em>pembayaran</em></h1>
          <p className="sub">Untuk mencatat pembayaran baru, buka pesanannya di halaman Pemesanan.</p>
        </div>
      </div>

      <section className="kpis">
        <article className="card kpi"><p>Total diterima</p><strong>{short(total)}</strong></article>
        <article className="card kpi"><p>Jumlah transaksi</p><strong>{shown.length}</strong></article>
        <article className="card kpi"><p>Rata-rata per transaksi</p><strong>{shown.length ? short(total / shown.length) : "-"}</strong></article>
      </section>

      <div className="toolbar">
        <div className="chips">
          {METODE.map((m) => (
            <button key={m} className={`chip ${m === metode ? "on" : ""}`} onClick={() => setMetode(m)}>{m}</button>
          ))}
        </div>
        <input className="tsearch" placeholder="Cari pembeli, motor, atau no. pesanan" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Tanggal</th><th>Pembeli</th><th>Motor</th><th>Cabang</th><th>Metode</th><th className="r">Nominal</th></tr>
            </thead>
            <tbody>
              {shown.map((p) => (
                <tr key={p.id_pembayaran}>
                  <td>{tgl(p.tanggal_pembayaran)}<small>{p.id_pembayaran}</small></td>
                  <td><strong>{p.nama_pembeli}</strong><small>PO-{p.id_pemesanan}</small></td>
                  <td>{p.ringkasan_motor}</td>
                  <td>{p.cabang_showroom}</td>
                  <td>{p.metode_pembayaran}</td>
                  <td className="r">{rp(p.nominal_pembayaran)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows && shown.length === 0 && <p className="empty">Tidak ada pembayaran yang cocok.</p>}
      </div>
    </div>
  );
}