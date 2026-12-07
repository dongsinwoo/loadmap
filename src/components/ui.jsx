import { Link } from "react-router-dom";

export const LEVEL_LABEL = { basic: "기초", core: "핵심", advanced: "심화" };

export function PageHead({ crumbs = [], title, sub, right }) {
  return (
    <>
      <div className="crumb">
        {crumbs.map((c, i) => (
          <span key={i} style={{ display: "contents" }}>
            {c.to ? <Link to={c.to}>{c.label}</Link> : <span className="pill">{c.label}</span>}
            {i < crumbs.length - 1 && <span>›</span>}
          </span>
        ))}
        {right && <span style={{ marginLeft: "auto" }}>{right}</span>}
      </div>
      <div className="h1">{title}</div>
      {sub && <div className="h1sub">{sub}</div>}
    </>
  );
}

export function Section({ label, title, right, children }) {
  return (
    <div className="card">
      <div className="sec">
        {label && <span className="pill">{label}</span>}
        <b>{title}</b>
        {right && <span className="right">{right}</span>}
      </div>
      {children}
    </div>
  );
}

export function ProgressBar({ pct, color }) {
  return (
    <div className="prog">
      <i style={{ width: `${pct}%`, background: color || undefined }} />
    </div>
  );
}

export function LabeledBar({ label, pct, value, color, to }) {
  const body = (
    <div className="pbar">
      <span className="lb">{label}</span>
      <span className="tr">
        <i style={{ width: `${pct}%`, background: color || undefined }} />
      </span>
      <span className="vc">{value ?? `${pct}%`}</span>
    </div>
  );
  return to ? (
    <Link to={to} style={{ textDecoration: "none", color: "inherit", display: "block" }}>
      {body}
    </Link>
  ) : (
    body
  );
}

export function Stat({ value, label, tone, to }) {
  const cls = `stat ${tone || ""} ${to ? "link" : ""}`;
  const body = (
    <>
      <b>{value}</b>
      <span>{label}</span>
    </>
  );
  return to ? (
    <Link className={cls} to={to}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

export const LevelTag = ({ level }) => <span className={`lv ${level}`}>{LEVEL_LABEL[level] || level}</span>;

export function Empty({ emoji = "📭", children, action }) {
  return (
    <div className="empty-state">
      <span className="em">{emoji}</span>
      <p>{children}</p>
      {action}
    </div>
  );
}
