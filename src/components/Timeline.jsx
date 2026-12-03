import { lifespan, yearLabel } from "../lib/lifespan";
import { useI18n } from "../i18n/I18n";
/** Life bars of the figures on one time axis; overlapping years are visible at a glance. */
export default function Timeline({ figures, highlight }) {
  const { t, name } = useI18n();
  const rows = figures.map((f) => ({ f, s: lifespan(f) })).filter((r) => r.s).sort((a, b) => a.s.from - b.s.from);
  if (!rows.length) return null; const from = Math.min(...rows.map((r) => r.s.from)), to = Math.max(...rows.map((r) => r.s.to)), span = Math.max(1, to - from), x = (y) => ((y - from) / span) * 100;
  const ticks = Array.from({ length: 5 }, (_, i) => Math.round(from + (span * i) / 4));
  return (
    <figure className="timeline" aria-label={t("Уақыт сызығы")}>
      <div className="tl-axis">{ticks.map((tk) => <span key={tk} style={{ left: `${x(tk)}%` }}>{t(yearLabel(tk))}</span>)}</div>
      <ul>{rows.map(({ f, s }) => <li key={f.id} className={highlight?.includes(f.id) ? "hl" : ""}><span className="tl-name">{name(f.name)}</span><span className="tl-track"><span className={`tl-bar ${s.approx ? "approx" : ""}`} style={{ left: `${x(s.from)}%`, width: `${Math.max(1.2, x(s.to) - x(s.from))}%` }} title={t(`${yearLabel(s.from)} – ${yearLabel(s.to)}`) + (s.approx ? ` (${t("шамамен")})` : "")} /></span></li>)}</ul>
      <figcaption>{t("Жолақ — өмір жылдары. Жолақ сызықпен белгіленсе, жылдың бірі шамамен алынған.")}</figcaption>
    </figure>
  );
}
