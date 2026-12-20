import { useEffect, useState } from "react";
import { api } from "../api/client";
import "./Dashboard.css";
import "./Pemesanan.css";
import "./Portal.css";

const rp = (n) => "Rp" + new Intl.NumberFormat("id-ID").format(n);
const tgl = (d) => new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

export default function PembayaranSaya() {
  const [rows, setRows] = useState(null);
  useEffect(() => { api.payments().then(setRows); }, []);
  const total = (rows || []).reduce((a, p) => a + p.nominal_pembayaran, 0);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="display hero">Pembayaran <em>saya</em></h1>
          <p className="sub">{rows ? `${rows.length} pembayaran tercatat` : "Memuat data..."}</p>
        </div>
      </div>

      <article className="card sum-card">
        <p className="eyebrow">Total yang sudah dibayar</p>
        <strong>{rp(total)}</strong>
      </article>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Tanggal</th><th>Pesanan</th><th>Metode</th><th className="r">Nominal</th></tr>
            </thead>
            <tbody>
              {(rows || []).map((p) => (
                <tr key={p.id_pembayaran}>
                  <td>{tgl(p.tanggal_pembayaran)}</td>
                  <td><strong>{p.ringkasan_motor}</strong><small>PO-{p.id_pemesanan}</small></td>
                  <td>{p.metode_pembayaran}</td>
                  <td className="r">{rp(p.nominal_pembayaran)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows && rows.length === 0 && <p className="empty">Belum ada pembayaran.</p>}
      </div>
    </div>
  );
}