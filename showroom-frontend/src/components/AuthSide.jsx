import { Link } from "react-router-dom";

export default function AuthSide({ title, dim }) {
  return (
    <aside className="login-side">
      <img className="side-img" src="/login.webp" alt="" />
      <div className="side-shade" />
      <div className="side-content">
        <Link to="/katalog" className="side-logo"><img src="/logo-mark.png" alt="" /><span>Moto<b>Via</b></span></Link>
        <div>
          <h1>{title} <span className="dim">{dim}</span></h1>
        </div>
      </div>
    </aside>
  );
}