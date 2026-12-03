import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { yearLabel } from "../lib/lifespan";
import { ERA_COLORS } from "../lib/eras";
import { translate, useI18n } from "../i18n/I18n";

// 2 600 years do not fit on one linear axis: the scale is stretched where there are more people.
const SEGMENTS = [[-650, 500, 0, 11], [500, 1400, 11, 27], [1400, 1800, 27, 56], [1800, 2030, 56, 100]];
export const pos = (y) => { for (const [a, b, x0, x1] of SEGMENTS) if (y <= b) return x0 + ((Math.max(y, a) - a) / (b - a)) * (x1 - x0); return 100; };
const TICKS = [-500, 500, 1000, 1400, 1600, 1700, 1800, 1850, 1900, 1950, 2000];

/** Every figure as a bar on one time axis. Bars are packed into rows so that nobody overlaps. */
export default function TimeRiver({ items, highlight = [], dark = false }) {
  const nav = useNavigate(), [tip, setTip] = useState(null), { t, name, lang } = useI18n();
  const rows = useMemo(() => {
    const out = []; [...items].sort((a, b) => a.from - b.from).forEach((f) => { const x = pos(f.from), w = Math.max(0.6, pos(f.to) - x); let r = out.findIndex((end) => end + 0.5 < x); if (r < 0) { r = out.length; out.push(0); } out[r] = x + w; f._r = r; f._x = x; f._w = w; });
    return out.length;
  }, [items]);
  return (
    <figure className={`river ${dark ? "dark" : ""}`} onMouseLeave={() => setTip(null)}>
      <div className="river-eras" aria-hidden="true">{Object.entries(ERA_COLORS).map(([era, c]) => <span key={era}><i style={{ background: c }} />{t(era)}</span>)}</div>
      <div className="river-plot" style={{ height: rows * 9 + 8 }}>
        {[1400, 1800].map((y) => <span key={y} className="river-break" style={{ left: `${pos(y)}%` }} />)}
        {items.map((f) => (
          <button type="button" key={f.id} tabIndex={-1} aria-hidden="true" className={`river-bar ${f.approx ? "approx" : ""} ${highlight.includes(f.id) ? "hl" : ""}`}
            style={{ left: `${f._x}%`, width: `${f._w}%`, top: f._r * 9 + 4, "--c": ERA_COLORS[f.era] }}
            onMouseEnter={(e) => setTip({ f, x: e.currentTarget.offsetLeft + e.currentTarget.offsetWidth / 2, y: f._r * 9 })} onClick={() => nav(`/figures/${f.id}`)} />
        ))}
        {tip && <div className="river-tip" style={{ left: tip.x, top: tip.y }}><strong>{name(tip.f.name)}</strong><span>{t(`${yearLabel(tip.f.from)} – ${yearLabel(tip.f.to)}`)}{tip.f.approx ? ` (${t("шамамен")})` : ""}</span></div>}
      </div>
      <div className="river-axis" aria-hidden="true">{TICKS.map((tk) => <span key={tk} className={tk < 1400 ? "early" : tk % 100 ? "half" : ""} style={{ left: `${pos(tk)}%` }}>{tk < 0 ? translate(lang, `б.з.д. ${-tk}`) : tk}</span>)}</div>
      {!dark && <figcaption>{t("Әр сызық — бір тұлғаның өмірі. Тінтуірді апарыңыз немесе басыңыз. Уақыт осі адамдар көп кезеңде кеңейтілген.")}</figcaption>}
    </figure>
  );
}
