import { useEffect, useState } from "react";
import { api } from "../api/client";
import Icon from "../components/Icon";
import "./Katalog.css";

const rp = (n) => "Rp" + new Intl.NumberFormat("id-ID").format(n);

export default function Katalog() {
  const [motors, setMotors] = useState(null);
  const [cabang, setCabang] = useState([]);
  const [merek, setMerek] = useState("Semua");
  const [q, setQ] = useState("");

  useEffect(() => {
    api.publicMotors().then(setMotors);
    api.publicCabang().then(setCabang);
  }, []);

  const mereks = ["Semua", ...new Set((motors || []).map((m) => m.merek))];
  const t = q.trim().toLowerCase();
  const shown = (motors || []).filter(
    (m) => (merek === "Semua" || m.merek === merek) && (!t || `${m.merek} ${m.model}`.toLowerCase().includes(t))
  );

  return (
    <>
      <section className="k-hero">
        <p className="eyebrow">MotoVia · Showroom Motor</p>
        <h1 className="display">Temukan motor <em>yang pas untukmu.</em></h1>
        <p className="lead">Lihat model dan harga terbaru, lalu kunjungi cabang terdekat. Pembelian dilayani langsung oleh kasir kami di showroom.</p>
        <div className="k-actions">
          <a className="k-btn" href="#motor">Lihat motor</a>
          <a className="k-btn ghost" href="#cabang">Cabang kami</a>
        </div>
      </section>

      <section className="k-section" id="motor">
        <div className="k-head">
          <h2>Pilih <em>motormu</em></h2>
          <div className="k-tools">
            {mereks.map((m) => (
              <button key={m} className={`k-chip ${m === merek ? "on" : ""}`} onClick={() => setMerek(m)}>{m}</button>
            ))}
            <input className="k-search" placeholder="Cari model" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <div className="k-grid">
          {shown.map((m) => (
            <article className="k-card" key={`${m.merek}|${m.model}`}>
              <div className="k-thumb"><Icon name="motor" size={56} /></div>
              <p className="eyebrow">{m.merek}</p>
              <h3>{m.model}</h3>
              <p className="k-price">{rp(m.harga_satuan)}</p>
            </article>
          ))}
          {motors && shown.length === 0 && <p className="k-empty">Tidak ada motor yang cocok.</p>}
        </div>
      </section>

      <section className="k-section" id="cabang">
        <div className="k-head"><h2>Cabang <em>kami</em></h2></div>
        <div className="k-branches">
          {cabang.map((c) => (
            <article className="k-branch" key={c.cabang_showroom}>
              <h3>{c.cabang_showroom}</h3>
              <p>{c.alamat_showroom}</p>
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.alamat_showroom)}`} target="_blank" rel="noopener noreferrer">
                Lihat di peta ↗
              </a>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}