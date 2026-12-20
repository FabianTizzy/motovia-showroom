import { useEffect, useState } from "react";
import { useAuth } from "../auth/auth";
import { api } from "../api/client";
import Icon from "../components/Icon";
import "./Dashboard.css";

const PERIODS = { "7d": "7 hari", "30d": "30 hari", "12m": "12 bulan" };
const nf = (n) => n.toLocaleString("id-ID", { maximumFractionDigits: 2 });
const rp = (n) => "Rp" + new Intl.NumberFormat("id-ID").format(n);
const short = (n) => (n >= 1e9 ? `Rp${nf(n / 1e9)} M` : `Rp${nf(n / 1e6)} Jt`);

function Delta({ v }) {
  const up = v >= 0;
  return <span className={`delta ${up ? "up" : "down"}`}><Icon name={up ? "up" : "down"} size={12} />{Math.abs(v)}%</span>;
}

function AreaChart({ data }) {
  const W = 600, H = 200;
  const max = Math.max(...data.sekarang, ...data.sebelumnya) * 1.1;
  const line = (arr) => arr.map((v, i) => `${i ? "L" : "M"}${((i / (arr.length - 1)) * W).toFixed(1)} ${(H - (v / max) * H).toFixed(1)}`).join("");
  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--brand)" stopOpacity="0.22" />
            <stop offset="1" stopColor="var(--brand)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} className="c-grid" />)}
        <path d={`${line(data.sekarang)}L${W} ${H}L0 ${H}Z`} fill="url(#fill)" />
        <path d={line(data.sebelumnya)} className="c-prev" />
        <path d={line(data.sekarang)} className="c-cur" />
      </svg>
      <div className="chart-labels">{data.labels.map((l) => <span key={l}>{l}</span>)}</div>
    </div>
  );
}

export default function Dashboard() {
  const { can, user } = useAuth();
  const [period, setPeriod] = useState("7d");
  const [sum, setSum] = useState(null);
  const [sales, setSales] = useState(null);
  const [cabang, setCabang] = useState([]);
  const [top, setTop] = useState([]);
  const [orders, setOrders] = useState([]);
  const isAdmin = can("dash.chart");

  useEffect(() => {
    api.summary(period).then(setSum);
    if (isAdmin) { api.sales(period).then(setSales); api.salesByCabang(period).then(setCabang); }
  }, [period, isAdmin]);
  useEffect(() => { api.topProducts().then(setTop); api.recentOrders().then(setOrders); }, []);

  const hour = new Date().getHours();
  const greet = hour < 11 ? "pagi" : hour < 15 ? "siang" : hour < 18 ? "sore" : "malam";
  const kpis = sum ? [
    sum.pendapatan && { label: "Pendapatan", value: short(sum.pendapatan.nilai), d: sum.pendapatan.delta_persen },
    { label: "Unit terjual", value: sum.unit_terjual.nilai, d: sum.unit_terjual.delta_persen },
    { label: "Pesanan belum lunas", value: sum.pesanan_diproses.nilai, d: sum.pesanan_diproses.delta_persen },
    { label: "Pembeli baru", value: sum.pembeli_baru.nilai, d: sum.pembeli_baru.delta_persen },
  ].filter(Boolean) : [];
  const maxCab = Math.max(1, ...cabang.map((c) => c.pendapatan));
  const total = sales ? sales.sekarang.reduce((a, b) => a + b, 0) : 0;

  return (
    <div className="dashboard">
      <div className="page-head">
        <div>
          <p className="eyebrow">
            Ringkasan · {new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
          <h1 className="display hero">Selamat {greet},<br /><em>{user.nama}.</em></h1>
          <p className="sub">{sum ? `${sum.pesanan_diproses.nilai} pesanan belum lunas.` : "Memuat data..."}</p>
        </div>
        {isAdmin && (
          <div className="segmented" role="tablist">
            {Object.entries(PERIODS).map(([k, label]) => (
              <button key={k} role="tab" aria-selected={k === period} className={k === period ? "on" : ""} onClick={() => setPeriod(k)}>{label}</button>
            ))}
          </div>
        )}
      </div>

      <section className="kpis">
        {kpis.map((k) => (
          <article className="card kpi" key={k.label}>
            <p>{k.label}</p>
            <strong>{k.value}</strong>
            <Delta v={k.d} />
          </article>
        ))}
      </section>

      {isAdmin && sales && (
        <section className="row two">
          <article className="card">
            <header className="card-head">
              <div><h3>Tren <em>Penjualan</em></h3><p>{short(total)} dalam {PERIODS[period]} terakhir</p></div>
              <div className="legend"><i className="l-cur" />Periode ini<i className="l-prev" />Sebelumnya</div>
            </header>
            <AreaChart data={sales} />
          </article>
          <article className="card">
            <header className="card-head"><div><h3>Penjualan <em>per cabang</em></h3><p>{PERIODS[period]} terakhir</p></div></header>
            <ul className="top">
              {cabang.map((c) => (
                <li key={c.cabang_showroom}>
                  <div className="top-row"><strong>{c.cabang_showroom}</strong><span>{short(c.pendapatan)}</span></div>
                  <div className="bar"><i style={{ width: `${(c.pendapatan / maxCab) * 100}%` }} /></div>
                  <small>{c.unit} unit</small>
                </li>
              ))}
            </ul>
          </article>
        </section>
      )}

      <section className="row two">
        <article className="card">
          <header className="card-head"><div><h3>{isAdmin ? <>Pesanan <em>terbaru</em></> : <>Pesanan <em>saya</em></>}</h3><p>{orders.length} transaksi terakhir</p></div></header>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Pembeli</th><th>Motor</th><th>Cabang</th><th className="r">Total</th><th>Status</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id_pemesanan}>
                    <td><strong>{o.pembeli}</strong><small>PO-{o.id_pemesanan}</small></td>
                    <td>{o.motor}</td>
                    <td>{o.cabang}</td>
                    <td className="r">{rp(o.total)}</td>
                    <td><span className={`pill ${o.status.replace(" ", "")}`}>{o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="card">
          <header className="card-head"><div><h3>Motor <em>terlaris</em></h3><p>Unit terjual bulan ini</p></div></header>
          <ul className="top">
            {top.map((m) => (
              <li key={m.model}>
                <div className="top-row"><strong>{m.merek} {m.model}</strong><span>{m.terjual} unit</span></div>
                <div className="bar"><i style={{ width: `${(m.terjual / top[0].terjual) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </div>
  );
}
