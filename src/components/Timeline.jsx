import { lifespan, yearLabel } from "../lib/lifespan";
/** Life bars of the figures on one time axis; overlapping years are visible at a glance. */
export default function Timeline({ figures, highlight }) {
  const rows = figures.map((f) => ({ f, s: lifespan(f) })).filter((r) => r.s).sort((a, b) => a.s.from - b.s.from);
  if (!rows.length) return null; const from = Math.min(...rows.map((r) => r.s.from)), to = Math.max(...rows.map((r) => r.s.to)), span = Math.max(1, to - from), x = (y) => ((y - from) / span) * 100;
  const ticks = Array.from({ length: 5 }, (_, i) => Math.round(from + (span * i) / 4));
  return (
    <figure className="timeline" aria-label="Уақыт сызығы">
      <div className="tl-axis">{ticks.map((t) => <span key={t} style={{ left: `${x(t)}%` }}>{yearLabel(t)}</span>)}</div>
      <ul>{rows.map(({ f, s }) => <li key={f.id} className={highlight?.includes(f.id) ? "hl" : ""}><span className="tl-name">{f.name}</span><span className="tl-track"><span className={`tl-bar ${s.approx ? "approx" : ""}`} style={{ left: `${x(s.from)}%`, width: `${Math.max(1.2, x(s.to) - x(s.from))}%` }} title={`${yearLabel(s.from)} – ${yearLabel(s.to)}${s.approx ? " (шамамен)" : ""}`} /></span></li>)}</ul>
      <figcaption>Жолақ — өмір жылдары. Жолақ сызықпен белгіленсе, жылдың бірі шамамен алынған.</figcaption>
    </figure>
  );
}
