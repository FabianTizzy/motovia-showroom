import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { SITE, waLink } from "../config/site";
import { cabangImg, motorImg } from "../lib/media";
import "./Katalog.css";

const rp = (n) => "Rp" + new Intl.NumberFormat("id-ID").format(n);
const hide = (e) => { e.currentTarget.style.visibility = "hidden"; };

function Pill({ to, href, primary, children }) {
  const cls = `pill-btn ${primary ? "primary" : ""}`;
  const inner = <><i className="dot" />{children}<b>→</b></>;
  if (to) return <Link className={cls} to={to}>{inner}</Link>;
  const ext = href.startsWith("http");
  return <a className={cls} href={href} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{inner}</a>;
}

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
  const wa = waLink(SITE.wa);

  return (
    <>
      <section className="k-hero">
        <div className="k-wrap">
          <p className="eyebrow">MotoVia · Showroom Motor</p>
          <h1>Temukan motor <span className="dim">yang pas untukmu.</span></h1>
          <p className="lead">Lihat model dan harga terbaru, lalu kunjungi cabang terdekat. Pembelian dilayani langsung oleh kasir kami di showroom.</p>
          <div className="k-actions">
            <Pill href="#motor" primary>Lihat motor</Pill>
            <Pill href={wa}>Hubungi kami</Pill>
          </div>
          <div className="k-stats">
            <span className="k-stat"><strong>{cabang.length || "–"}</strong> cabang</span>
            <span className="k-stat"><strong>{motors ? motors.length : "–"}</strong> model motor</span>
            <span className="k-stat">{SITE.jam}</span>
          </div>
        </div>
      </section>

      <section className="k-wrap k-section" id="motor">
        <div className="k-head">
          <h2>Pilih <span className="dim">motormu.</span></h2>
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
              <div className="k-photo">
                <img src={motorImg(m.merek, m.model)} alt={`${m.merek} ${m.model}`} loading="lazy" onError={hide} />
              </div>
              <p className="eyebrow">{m.merek}</p>
              <h3>{m.model}</h3>
              <p className="k-price">{rp(m.harga_satuan)}</p>
            </article>
          ))}
          {motors && shown.length === 0 && <p className="k-empty">Tidak ada motor yang cocok.</p>}
        </div>
      </section>

      <section className="k-wrap k-section">
        <div className="k-head"><h2>Detail yang <span className="dim">terasa.</span></h2></div>
        <div className="k-detail">
          {[1, 2, 3].map((i) => <img key={i} src={`/detail/detail-${i}.webp`} alt="" loading="lazy" onError={hide} />)}
        </div>
      </section>

      <section className="k-wrap k-section" id="cabang">
        <div className="k-head"><h2>Cabang <span className="dim">kami.</span></h2></div>
        <div className="k-branches">
          {cabang.map((c) => (
            <article className="k-branch" key={c.cabang_showroom}>
              <div className="k-bphoto"><img src={cabangImg(c.cabang_showroom)} alt="" loading="lazy" onError={hide} /></div>
              <div className="k-btext">
                <h3>{c.cabang_showroom}</h3>
                <p>{c.alamat_showroom}</p>
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.alamat_showroom)}`} target="_blank" rel="noopener noreferrer">Lihat di peta ↗</a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="k-wrap k-section" id="kontak">
        <div className="k-contact">
          <div>
            <h2>Ada pertanyaan? <span className="dim">Hubungi kami.</span></h2>
            <p>Kasir kami siap membantu pembelian dan pertanyaan seputar motor.</p>
            <Pill href={wa} primary>Chat WhatsApp</Pill>
          </div>
          <dl>
            <div><dt>WhatsApp</dt><dd><a href={wa}>{SITE.wa}</a></dd></div>
            <div><dt>Email</dt><dd><a href={`mailto:${SITE.email}`}>{SITE.email}</a></dd></div>
            <div><dt>Jam buka</dt><dd>{SITE.jam}</dd></div>
            <div><dt>Hari libur</dt><dd>{SITE.libur}</dd></div>
          </dl>
        </div>
      </section>
    </>
  );
}