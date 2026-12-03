import { useEffect, useId, useRef } from "react";
import { Link } from "react-router";
import { dateTime } from "../lib/format";
import { useI18n } from "../i18n/I18n";

export function Spinner({ label = "Жүктеліп жатыр…" }) { const { t } = useI18n(); return <div className="state" role="status"><span className="spinner" aria-hidden="true" />{t(label)}</div>; }
export function ErrorState({ error, onRetry, title = "Жүктеу сәтсіз аяқталды" }) {
  const { t } = useI18n();
  return <div className="state state-error" role="alert"><strong>{t(title)}</strong><p>{t(error?.message || String(error || ""))}</p>{onRetry && <button type="button" className="btn" onClick={onRetry}>{t("Қайталау")}</button>}</div>;
}
export const Saved = ({ at }) => { const { t } = useI18n(); return at ? <p className="saved" role="status">💾 {t("Интернет жоқ: {time} кезінде сақталған деректер көрсетіліп тұр.", { time: dateTime(at) })}</p> : null; };
export const Empty = ({ title, children, action }) => <div className="state"><strong>{title}</strong>{children && <p>{children}</p>}{action}</div>;
export const PageHead = ({ title, sub, kicker, children }) => <header className="page-head">{kicker && <p className="kicker light">{kicker}</p>}<div className="page-head-row"><div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>{children && <div className="page-actions">{children}</div>}</div></header>;
export function Field({ label, error, hint, children }) {
  const id = useId(); const child = typeof children === "function" ? children({ id, "aria-invalid": Boolean(error), "aria-describedby": error || hint ? `${id}-m` : undefined }) : children;
  return <div className={`field ${error ? "has-error" : ""}`}><label htmlFor={id}>{label}</label>{child}{(error || hint) && <small id={`${id}-m`} className={error ? "msg-error" : "msg"}>{error || hint}</small>}</div>;
}
export function Modal({ title, onClose, children }) {
  const ref = useRef(null), { t } = useI18n();
  useEffect(() => { const d = ref.current, back = document.activeElement; d.showModal(); return () => { d.close(); back?.focus?.(); }; }, []);
  return <dialog ref={ref} className="modal" aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === ref.current && onClose()}><div className="modal-in"><div className="modal-head"><h2>{title}</h2><button type="button" className="icon-btn" aria-label={t("Жабу")} onClick={onClose}>✕</button></div>{children}</div></dialog>;
}
export function Pagination({ page, totalPages, onPage }) {
  const { t } = useI18n(); if (totalPages <= 1) return null; const pages = [...new Set([1, page - 1, page, page + 1, totalPages].filter((p) => p >= 1 && p <= totalPages))];
  return <nav className="pagination" aria-label={t("Беттер")}><button type="button" className="btn" disabled={page <= 1} onClick={() => onPage(page - 1)}>← {t("Алдыңғы")}</button><span className="pages">{pages.map((p, i) => <span key={p}>{i > 0 && p - pages[i - 1] > 1 && "…"}<button type="button" className={`page ${p === page ? "on" : ""}`} aria-current={p === page ? "page" : undefined} onClick={() => onPage(p)}>{p}</button></span>)}</span><button type="button" className="btn" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>{t("Келесі")} →</button></nav>;
}
export const Stat = ({ label, value, sub, to, tone = "", icon }) => { const body = <>{icon && <span className="stat-i" aria-hidden="true">{icon}</span>}<span className="stat-label">{label}</span><span className="stat-value">{value}</span>{sub && <span className="stat-sub">{sub}</span>}</>; return to ? <Link to={to} className={`stat ${tone}`}>{body}</Link> : <div className={`stat ${tone}`}>{body}</div>; };
export function Bars({ rows, total, onPick, picked }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return <ul className="bars">{rows.map((r) => <li key={r.key}><button type="button" className={`bar-row ${picked === r.key ? "on" : ""}`} onClick={() => onPick?.(r.key)} disabled={!onPick}><span className="bar-label"><span>{r.label || r.key}</span><b>{r.count}{total ? ` · ${Math.round((r.count / total) * 100)}%` : ""}</b></span><span className="bar-track"><span className="bar-fill" style={{ width: `${(r.count / max) * 100}%`, ...(r.color ? { background: r.color } : {}) }} /></span></button></li>)}</ul>;
}
