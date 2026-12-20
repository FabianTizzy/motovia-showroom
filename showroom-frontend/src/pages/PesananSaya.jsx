import { useEffect, useState } from "react";
import { api } from "../api/client";
import "./Dashboard.css";
import "./Pemesanan.css";
import "./Portal.css";

const rp = (n) => "Rp" + new Intl.NumberFormat("id-ID").format(n);
const tgl = (d) => new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

function OrderCard({ o }) {
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const sisa = o.total - o.total_dibayar;

  const toggle = () => {
    if (!open && !detail) api.order(o.id_pemesanan).then(setDetail);
    setOpen(!open);
  };

  return (
    <article className="card order-card">
      <header>
        <div>
          <p className="eyebrow">PO-{o.id_pemesanan} · {tgl(o.tanggal_pemesanan)}</p>
          <h3>{o.ringkasan_motor}</h3>
        </div>
        <span className={`pill ${o.status.replace(" ", "")}`}>{o.status}</span>
      </header>

      <div className="bar"><i style={{ width: `${Math.min(100, (o.total_dibayar / o.total) * 100)}%` }} /></div>
      <div className="meta">
        <span>Dibayar {rp(o.total_dibayar)} dari {rp(o.total)}</span>
        <strong>{sisa > 0 ? `Sisa ${rp(sisa)}` : "Lunas"}</strong>
      </div>

      <button className="link" onClick={toggle} aria-expanded={open}>
        {open ? "Sembunyikan" : "Lihat"} riwayat pembayaran
      </button>

      {open && (
        !detail ? <p className="muted-text">Memuat...</p>
        : detail.pembayaran.length === 0 ? <p className="muted-text">Belum ada pembayaran.</p>
        : detail.pembayaran.map((p) => (
            <div className="line" key={p.id_pembayaran}>
              <span>{tgl(p.tanggal_pembayaran)} · {p.metode_pembayaran}</span>
              <strong>{rp(p.nominal_pembayaran)}</strong>
            </div>
          ))
      )}
    </article>
  );
}

export default function PesananSaya() {
  const [rows, setRows] = useState(null);
  useEffect(() => { api.orders().then(setRows); }, []);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="display hero">Pesanan <em>saya</em></h1>
          <p className="sub">{rows ? `${rows.length} pesanan` : "Memuat data..."}</p>
        </div>
      </div>

      <p className="notice">Untuk membayar atau mengubah pesanan, hubungi kasir di showroom. Pembayaran yang sudah dicatat akan muncul di sini.</p>

      {rows && rows.length === 0 && <p className="empty">Belum ada pesanan.</p>}
      <div className="orders">
        {(rows || []).map((o) => <OrderCard key={o.id_pemesanan} o={o} />)}
      </div>
    </div>
  );
}