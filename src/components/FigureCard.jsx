import { memo } from "react";
import { Link } from "react-router";
import { yearsLabel } from "../lib/lifespan";
import { eraColor } from "../lib/eras";
import Portrait from "./Portrait";

function FigureCard({ figure, favorite, onFavorite }) {
  return (
    <article className="figure-card" style={{ "--c": eraColor(figure.era) }}>
      <Link to={`/figures/${figure.id}`} className="figure-link">
        <Portrait figure={figure} size="card" />
        <span className="figure-text"><span className="era-chip">{figure.era}</span><strong>{figure.name}</strong><span className="muted">{yearsLabel(figure)} · {figure.category}</span></span>
      </Link>
      {onFavorite && <button type="button" className={`fav ${favorite ? "on" : ""}`} aria-pressed={favorite} aria-label={favorite ? `${figure.name}: таңдаулыдан алу` : `${figure.name}: таңдаулыға қосу`} onClick={() => onFavorite(figure)}>{favorite ? "★" : "☆"}</button>}
    </article>
  );
}
export default memo(FigureCard);
