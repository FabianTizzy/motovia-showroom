import { useEffect, useState } from "react";
import { api } from "../api/client";
import { useAuth } from "../auth/auth";

const rp = (n) => "Rp" + new Intl.NumberFormat("id-ID").format(n);
const key = (m) => `${m.merek}|${m.model}`;

export default function PesananBaru({ onClose, onCreated }) {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";

  const [motors, setMotors] = useState([]);
  const [buyers, setBuyers] = useState([]);
  const [cashiers, setCashiers] = useState([]);
  const [email, setEmail] = useState(""); // "" = belum dipilih, "__baru" = daftarkan pembeli baru
  const [baru, setBaru] = useState({ nama_pembeli: "", email_pembeli: "", alamat_pembeli: "" });
  const [kasir, setKasir] = useState("");
  const [jenis, setJenis] = useState("DP");
  const [rows, setRows] = useState([{ motor: "", jumlah: 1 }]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.motors().then(setMotors);
    api.buyers().then(setBuyers);
    if (isAdmin) api.cashiers().then(setCashiers);
  }, [isAdmin]);

  useEffect(() => {
    const esc = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  const byKey = Object.fromEntries(motors.map((m) => [key(m), m]));
  const total = rows.reduce((a, r) => a + (byKey[r.motor]?.harga_satuan || 0) * (Number(r.jumlah) || 0), 0);
  const setRow = (i, patch) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      let emailPembeli = email;
      if (email === "__baru") {
        const b = await api.addBuyer(baru);
        setBuyers((bs) => [...bs, b]); // kalau langkah berikutnya gagal, pembeli tidak didaftarkan dua kali
        setEmail(b.email_pembeli);
        emailPembeli = b.email_pembeli;
      }
      const items = rows.map((r) => ({ merek: byKey[r.motor].merek, model: byKey[r.motor].model, jumlah: Number(r.jumlah) }));
      const res = await api.createOrder({
        email_pembeli: emailPembeli,
        jenis_pembayaran: jenis,
        ...(isAdmin ? { id_karyawan: Number(kasir) } : {}),
        items,
      });
      onCreated(res.id_pemesanan);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <form className="drawer" onSubmit={submit} aria-label="Pesanan baru">
        <header className="drawer-head">
          <div>
            <h2>Pesanan baru</h2>
            <p>Harga diambil dari data motor.</p>
          </div>
          <button type="button" className="close" onClick={onClose} aria-label="Tutup">✕</button>
        </header>

        <section className="fields">
          <h3>Pembeli</h3>
          <label>Pilih pembeli
            <select value={email} onChange={(e) => setEmail(e.target.value)} required>
              <option value="">Pilih...</option>
              {buyers.map((b) => (
                <option key={b.email_pembeli} value={b.email_pembeli}>{b.nama_pembeli} · {b.email_pembeli}</option>
              ))}
              <option value="__baru">+ Pembeli baru</option>
            </select>
          </label>
          {email === "__baru" && (
            <>
              <label>Nama
                <input value={baru.nama_pembeli} onChange={(e) => setBaru({ ...baru, nama_pembeli: e.target.value })} required />
              </label>
              <label>Email
                <input type="email" value={baru.email_pembeli} onChange={(e) => setBaru({ ...baru, email_pembeli: e.target.value })} required />
              </label>
              <label>Alamat
                <input value={baru.alamat_pembeli} onChange={(e) => setBaru({ ...baru, alamat_pembeli: e.target.value })} />
              </label>
            </>
          )}
        </section>

        {isAdmin && (
          <section className="fields">
            <h3>Kasir</h3>
            <label>Dilayani oleh
              <select value={kasir} onChange={(e) => setKasir(e.target.value)} required>
                <option value="">Pilih kasir...</option>
                {cashiers.map((k) => (
                  <option key={k.id_karyawan} value={k.id_karyawan}>{k.nama_kasir} · {k.cabang_showroom}</option>
                ))}
              </select>
            </label>
          </section>
        )}

        <section className="fields">
          <h3>Motor</h3>
          {rows.map((r, i) => (
            <div className="row-item" key={i}>
              <select value={r.motor} onChange={(e) => setRow(i, { motor: e.target.value })} required aria-label="Motor">
                <option value="">Pilih motor...</option>
                {motors.map((m) => (
                  <option key={key(m)} value={key(m)} disabled={rows.some((x, j) => j !== i && x.motor === key(m))}>
                    {m.merek} {m.model} · {rp(m.harga_satuan)}
                  </option>
                ))}
              </select>
              <input type="number" min="1" max="99" value={r.jumlah} onChange={(e) => setRow(i, { jumlah: e.target.value })} required aria-label="Jumlah" />
              {rows.length > 1 && (
                <button type="button" className="close" onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))} aria-label="Hapus baris">✕</button>
              )}
            </div>
          ))}
          <button type="button" className="link" disabled={rows.length >= motors.length}
            onClick={() => setRows((rs) => [...rs, { motor: "", jumlah: 1 }])}>+ Tambah motor</button>
        </section>

        <section className="fields">
          <h3>Rencana bayar</h3>
          <div className="seg2">
            {[["DP", "DP (bisa dicicil)"], ["LUNAS", "Lunas (bayar penuh)"]].map(([v, label]) => (
              <label key={v} className={`opt ${jenis === v ? "on" : ""}`}>
                <input type="radio" name="jenis" value={v} checked={jenis === v} onChange={() => setJenis(v)} />
                {label}
              </label>
            ))}
          </div>
        </section>

        <div className="total"><span>Total pesanan</span><strong>{rp(total)}</strong></div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary" disabled={saving}>{saving ? "Menyimpan..." : "Simpan pesanan"}</button>
      </form>
    </>
  );
}