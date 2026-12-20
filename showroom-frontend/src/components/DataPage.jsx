import { useCallback, useEffect, useState } from "react";
import "../pages/Dashboard.css";
import "../pages/Pemesanan.css";

function Form({ singular, fields, row, onClose, onSaved, onSave, onDelete }) {
  const isNew = !row;
  const [vals, setVals] = useState(() => Object.fromEntries(fields.map((f) => [f.name, row?.[f.name] ?? ""])));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    const esc = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  const run = async (fn) => {
    setError("");
    setSaving(true);
    try {
      await fn();
      onSaved();
    } catch (err) {
      setError(err.message);
      setConfirming(false);
      setSaving(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(fields.map((f) => [f.name, f.type === "number" ? Number(vals[f.name]) : vals[f.name]]));
    run(() => onSave(payload, row));
  };

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <form className="drawer" onSubmit={submit} aria-label={isNew ? `Tambah ${singular}` : `Ubah ${singular}`}>
        <header className="drawer-head">
          <div>
            <h2>{isNew ? `Tambah ${singular}` : `Ubah ${singular}`}</h2>
          </div>
          <button type="button" className="close" onClick={onClose} aria-label="Tutup">✕</button>
        </header>

        <section className="fields">
            {fields.filter((f) => (isNew ? !f.editOnly : !f.createOnly)).map((f) => (
            <label key={f.name}>{f.label}
              {f.type === "select" ? (
                <select value={vals[f.name]} onChange={(e) => setVals({ ...vals, [f.name]: e.target.value })} required={f.required}>
                  <option value="">Pilih...</option>
                  {(f.options || []).map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : (
                <input
                  type={f.type || "text"} min={f.min} value={vals[f.name]} required={f.required}
                  autoComplete={f.type === "password" ? "new-password" : "off"}
                  disabled={!isNew && f.keyField}
                  onChange={(e) => setVals({ ...vals, [f.name]: e.target.value })}
                />
              )}
            </label>
          ))}
        </section>

        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary" disabled={saving}>{saving ? "Menyimpan..." : "Simpan"}</button>

        {!isNew && onDelete && (
          <section className="danger">
            {confirming ? (
              <div className="confirm">
                <p>Hapus {singular} ini? Tindakan ini tidak bisa dibatalkan.</p>
                <div className="two">
                  <button type="button" className="ghost" onClick={() => setConfirming(false)}>Batal</button>
                  <button type="button" className="danger-btn" disabled={saving} onClick={() => run(() => onDelete(row))}>Ya, hapus</button>
                </div>
              </div>
            ) : (
              <button type="button" className="danger-btn outline" onClick={() => setConfirming(true)}>Hapus {singular}</button>
            )}
          </section>
        )}
      </form>
    </>
  );
}

export default function DataPage({ heading, singular, columns, fields, rowKey, load, onSave, onDelete }) {
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(undefined); // undefined = tertutup, null = baru, objek = ubah

  const refresh = useCallback(() => load().then(setRows), [load]);
  useEffect(() => { refresh(); }, [refresh]);

  const t = q.trim().toLowerCase();
  const shown = (rows || []).filter((r) => !t || columns.some((c) => String(r[c.key] ?? "").toLowerCase().includes(t)));

  return (
    <div>
      <div className="page-head">
        <div>
            {heading && <h1 className="display hero">{heading[0]} <em>{heading[1]}</em></h1>}
          <p className="sub">{rows ? `${rows.length} ${singular}` : "Memuat data..."}</p>
        </div>
        <button className="primary add" onClick={() => setEditing(null)}>+ Tambah {singular}</button>
      </div>

      <div className="toolbar">
        <input className="tsearch" style={{ marginLeft: 0 }} placeholder={`Cari ${singular}`} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>{columns.map((c) => <th key={c.key} className={c.right ? "r" : ""}>{c.label}</th>)}</tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={rowKey(r)} className="clickable" tabIndex={0}
                  onClick={() => setEditing(r)} onKeyDown={(e) => e.key === "Enter" && setEditing(r)}>
                  {columns.map((c) => (
                    <td key={c.key} className={c.right ? "r" : ""}>
                      {c.render ? c.render(r) : c.strong ? <strong>{r[c.key]}</strong> : r[c.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows && shown.length === 0 && <p className="empty">Tidak ada data yang cocok.</p>}
      </div>

      {editing !== undefined && (
        <Form
          singular={singular} fields={fields} row={editing} onSave={onSave} onDelete={onDelete}
          onClose={() => setEditing(undefined)}
          onSaved={() => { setEditing(undefined); refresh(); }}
        />
      )}
    </div>
  );
}