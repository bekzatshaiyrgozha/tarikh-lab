import { memo } from "react";
import { Link } from "react-router";
import { yearsLabel } from "../lib/lifespan";
import { eraColor } from "../lib/eras";
import { useI18n } from "../i18n/I18n";
import Portrait from "./Portrait";

function FigureCard({ figure, favorite, onFavorite }) {
  const { t, name } = useI18n(), n = name(figure.name);
  return (
    <article className="figure-card" style={{ "--c": eraColor(figure.era) }}>
      <Link to={`/figures/${figure.id}`} className="figure-link">
        <Portrait figure={figure} size="card" />
        <span className="figure-text"><span className="era-chip">{t(figure.era)}</span><strong>{n}</strong><span className="muted">{t(yearsLabel(figure))} · {t(figure.category)}</span></span>
      </Link>
      {onFavorite && <button type="button" className={`fav ${favorite ? "on" : ""}`} aria-pressed={favorite} aria-label={t(favorite ? "{name}: таңдаулыдан алу" : "{name}: таңдаулыға қосу", { name: n })} onClick={() => onFavorite(figure)}>{favorite ? "★" : "☆"}</button>}
    </article>
  );
}
export default memo(FigureCard);
