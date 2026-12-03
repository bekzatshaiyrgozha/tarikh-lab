import { memo } from "react";
import { Link } from "react-router";
import { yearsLabel } from "../lib/lifespan";
import Portrait from "./Portrait";

function FigureCard({ figure, favorite, onFavorite }) {
  return (
    <article className="card figure-card">
      <Link to={`/figures/${figure.id}`} className="figure-link"><Portrait figure={figure} size="sm" /><span className="figure-text"><strong>{figure.name}</strong><span className="muted">{yearsLabel(figure)}</span><span className="chips"><span className="chip">{figure.era}</span><span className="chip soft">{figure.category}</span></span></span></Link>
      {onFavorite && <button type="button" className={`fav ${favorite ? "on" : ""}`} aria-pressed={favorite} aria-label={favorite ? `${figure.name}: таңдаулыдан алу` : `${figure.name}: таңдаулыға қосу`} onClick={() => onFavorite(figure)}>{favorite ? "★" : "☆"}</button>}
    </article>
  );
}
export default memo(FigureCard);
