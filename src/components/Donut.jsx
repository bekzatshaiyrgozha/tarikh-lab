/** A donut chart drawn with SVG strokes. Each slice is a button (keyboard and screen reader friendly). */
export default function Donut({ rows, total, onPick, center, totalLabel = "барлығы" }) {
  const R = 60, C = 2 * Math.PI * R; let start = 0;
  return (
    <div className="donut">
      <svg viewBox="0 0 160 160" role="img" aria-label={rows.map((r) => `${r.label || r.key}: ${r.count}`).join(", ")}>
        <circle cx="80" cy="80" r={R} fill="none" stroke="#eee8dd" strokeWidth="22" />
        {rows.filter((r) => r.count).map((r) => { const len = (r.count / total) * C, el = <circle key={r.key} cx="80" cy="80" r={R} fill="none" stroke={r.color} strokeWidth="22" strokeDasharray={`${Math.max(0, len - 2)} ${C}`} strokeDashoffset={-start} transform="rotate(-90 80 80)" className="slice" onClick={() => onPick?.(r.key)} />; start += len; return el; })}
        <text x="80" y="76" textAnchor="middle" className="donut-n">{center?.value ?? total}</text><text x="80" y="96" textAnchor="middle" className="donut-l">{center?.label ?? totalLabel}</text>
      </svg>
      <ul className="legend">{rows.map((r) => <li key={r.key}><button type="button" onClick={() => onPick?.(r.key)} disabled={!onPick}><i style={{ background: r.color }} /><span>{r.label || r.key}</span><b>{r.count}</b></button></li>)}</ul>
    </div>
  );
}
