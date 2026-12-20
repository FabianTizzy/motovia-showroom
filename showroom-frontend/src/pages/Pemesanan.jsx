import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";
import "./Dashboard.css";
import "./Pemesanan.css";
import PesananBaru from "./PesananBaru";
import { useAuth } from "../auth/auth";

const STATUS = ["Semua", "Lunas", "Cicilan", "Belum Bayar"];
const rp = (n) => "Rp" + new Intl.NumberFormat("id-ID").format(n);
const tgl = (d) => new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
const today = () => new Date().toISOString().slice(0, 10);
const pillClass = (s) => `pill ${s.replace(" ", "")}`;

function Detail({ id, onClose, onChanged, onDeleted }) {
  const { user } = useAuth();
  const [confirming, setConfirming] = useState(false);
  const [delError, setDelError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [o, setO] = useState(null);
  const [nominal, setNominal] = useState("");
  const [metode, setMetode] = useState("Transfer");
  const [tanggal, setTanggal] = useState(today());
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => api.order(id).then(setO), [id]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const esc = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

    const hapus = async () => {
    setDelError("");
    setDeleting(true);
    try {
      await api.deleteOrder(id);
      onDeleted();
    } catch (err) {
      setDelError(err.message);
      setConfirming(false);
      setDeleting(false);
    }
  };

  const sisa = o ? o.total - o.total_dibayar : 0;

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setSaving(true);
    try {
      await api.addPayment({ id_pemesanan: id, tanggal_pembayaran: tanggal, nominal_pembayaran: Number(nominal), metode_pembayaran: metode });
      setNominal("");
      await load();
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Detail pemesanan">
        {!o ? <p className="muted-text">Memuat...</p> : (
          <>
            <header className="drawer-head">
              <div>
                <h2>PO-{o.id_pemesanan}</h2>
                <p>{tgl(o.tanggal_pemesanan)} · {o.cabang_showroom}</p>
              </div>
              <button className="close" onClick={onClose} aria-label="Tutup">✕</button>
            </header>

            <div className="info">
              <div><small>Pembeli</small><strong>{o.nama_pembeli}</strong><span>{o.email_pembeli}</span></div>
              <div><small>Kasir</small><strong>{o.nama_kasir}</strong><span>Rencana bayar: {o.jenis_pembayaran}</span></div>
            </div>

            <section>
              <h3>Motor dipesan</h3>
              {o.items.map((i) => (
                <div className="line" key={i.merek + i.model}>
                  <span>{i.merek} {i.model} × {i.jumlah}</span>
                  <strong>{rp(i.jumlah * i.harga_satuan)}</strong>
                </div>
              ))}
            </section>

            <section>
              <div className="pay-head">
                <h3>Pembayaran</h3>
                <span className={pillClass(o.status)}>{o.status}</span>
              </div>
              <div className="bar"><i style={{ width: `${Math.min(100, (o.total_dibayar / o.total) * 100)}%` }} /></div>
              <div className="line sum"><span>Dibayar {rp(o.total_dibayar)} dari {rp(o.total)}</span><strong>Sisa {rp(sisa)}</strong></div>
              {o.pembayaran.length === 0 && <p className="muted-text">Belum ada pembayaran.</p>}
              {o.pembayaran.map((p) => (
                <div className="line" key={p.id_pembayaran}>
                  <span>{tgl(p.tanggal_pembayaran)} · {p.metode_pembayaran}</span>
                  <strong>{rp(p.nominal_pembayaran)}</strong>
                </div>
              ))}
            </section>

            {sisa > 0 && (
              <form className="pay-form" onSubmit={submit}>
                <h3>Catat pembayaran</h3>
                <label>Nominal (Rp)
                  <input type="number" min="1" max={sisa} value={nominal} onChange={(e) => setNominal(e.target.value)} required />
                </label>
                <button type="button" className="link" onClick={() => setNominal(String(sisa))}>Isi sisa tagihan</button>
                <div className="two">
                  <label>Metode
                    <select value={metode} onChange={(e) => setMetode(e.target.value)}>
                      <option>Transfer</option>
                      <option>Tunai</option>
                    </select>
                  </label>
                  <label>Tanggal
                    <input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} required />
                  </label>
                </div>
                {error && <p className="form-error" role="alert">{error}</p>}
                <button className="primary" disabled={saving}>{saving ? "Menyimpan..." : "Simpan pembayaran"}</button>
              </form>
            )}
                        {user.role === "admin" && (
              <section className="danger">
                {o.pembayaran.length > 0 ? (
                  <p className="muted-text">Pesanan yang sudah ada pembayaran tidak bisa dihapus.</p>
                ) : confirming ? (
                  <div className="confirm">
                    <p>Hapus PO-{o.id_pemesanan}? Tindakan ini tidak bisa dibatalkan.</p>
                    <div className="two">
                      <button type="button" className="ghost" onClick={() => setConfirming(false)}>Batal</button>
                      <button type="button" className="danger-btn" onClick={hapus} disabled={deleting}>
                        {deleting ? "Menghapus..." : "Ya, hapus"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button type="button" className="danger-btn outline" onClick={() => setConfirming(true)}>Hapus pesanan</button>
                )}
                {delError && <p className="form-error" role="alert">{delError}</p>}
              </section>
            )}
          </>
        )}
      </aside>
    </>
  );
}

export default function Pemesanan() {
  const [status, setStatus] = useState("Semua");
  const [q, setQ] = useState("");
  const [rows, setRows] = useState(null);
  const [openId, setOpenId] = useState(null);
    const [creating, setCreating] = useState(false);

  const load = useCallback(
    () => api.orders({ status: status === "Semua" ? "" : status, q }).then(setRows),
    [status, q]
  );
  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Pemesanan</h1>
          <p>{rows ? `${rows.length} pesanan` : "Memuat data..."}</p>
        </div>
        <button className="primary add" onClick={() => setCreating(true)}>+ Pesanan baru</button>
      </div>

      <div className="toolbar">
        <div className="chips">
          {STATUS.map((s) => (
            <button key={s} className={`chip ${s === status ? "on" : ""}`} onClick={() => setStatus(s)}>{s}</button>
          ))}
        </div>
        <input className="tsearch" placeholder="Cari pembeli, motor, atau no. pesanan"
          value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Pembeli</th><th>Motor</th><th>Cabang</th><th>Tanggal</th><th className="r">Total</th><th className="r">Dibayar</th><th>Status</th></tr>
            </thead>
            <tbody>
              {(rows || []).map((o) => (
                <tr key={o.id_pemesanan} className="clickable" tabIndex={0}
                  onClick={() => setOpenId(o.id_pemesanan)}
                  onKeyDown={(e) => e.key === "Enter" && setOpenId(o.id_pemesanan)}>
                  <td><strong>{o.nama_pembeli}</strong><small>PO-{o.id_pemesanan}</small></td>
                  <td>{o.ringkasan_motor}</td>
                  <td>{o.cabang_showroom}</td>
                  <td>{tgl(o.tanggal_pemesanan)}</td>
                  <td className="r">{rp(o.total)}</td>
                  <td className="r">{rp(o.total_dibayar)}</td>
                  <td><span className={pillClass(o.status)}>{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows && rows.length === 0 && <p className="empty">Tidak ada pesanan yang cocok.</p>}
      </div>

      {openId && <Detail id={openId} onClose={() => setOpenId(null)} onChanged={load} onDeleted={load} />}
        {creating && (
        <PesananBaru
          onClose={() => setCreating(false)}
          onCreated={(id) => { setCreating(false); load(); setOpenId(id); }}
        />
      )}
    </div>
  );
}