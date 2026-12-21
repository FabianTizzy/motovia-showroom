import { useState } from "react";
import Icon from "./Icon";

export default function PasswordInput({ value, onChange, autoComplete, minLength }) {
  const [show, setShow] = useState(false);
  return (
    <div className="pw">
      <input type={show ? "text" : "password"} value={value} onChange={onChange}
        autoComplete={autoComplete} minLength={minLength} required />
      <button type="button" className="pw-toggle" onClick={() => setShow((v) => !v)}
        aria-label={show ? "Sembunyikan password" : "Tampilkan password"} aria-pressed={show}>
        <Icon name={show ? "eyeOff" : "eye"} size={18} />
      </button>
    </div>
  );
}