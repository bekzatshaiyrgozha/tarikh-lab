import { Link } from "react-router";
import { useAsync } from "../hooks/useAsync";
import { getFiguresByIds } from "../api/figuresApi";
import { eraColor } from "../lib/eras";
import Portrait from "./Portrait";
import { useI18n } from "../i18n/I18n";

/** Round photo of a figure (Wikipedia thumbnail, initials if there is none). */
export const Face = ({ figure, size = "face" }) => <span className="face-wrap" style={{ "--c": eraColor(figure.era) }}><Portrait figure={figure} size={size} /></span>;

/** Loads figures by id once (same request is cached) and gives them to the children. */
export function useFiguresByIds(ids) {
  const key = ids.length ? `ids/${ids.join(",")}` : null;
  return useAsync(key, () => getFiguresByIds(ids), { enabled: ids.length > 0, persist: true });
}

/** Overlapping faces, e.g. the figures of a project. */
export function FaceStack({ ids, max = 5 }) {
  const { data } = useFiguresByIds(ids.slice(0, max)), { t } = useI18n();
  if (!ids.length) return <span className="muted small">{t("Әзірге тұлға жоқ")}</span>;
  return <span className="stack" aria-label={t("{n} тұлға", { n: ids.length })}>{(data || []).map((f) => <Face key={f.id} figure={f} />)}{ids.length > max && <span className="stack-more">+{ids.length - max}</span>}</span>;
}

/** A row of famous figures with photos, each a link. */
export function FaceStrip({ ids, title }) {
  const { data } = useFiguresByIds(ids), { name } = useI18n();
  return (
    <section className="strip" aria-label={title}>
      {(data || ids.map((id) => ({ id, name: "", era: "" }))).map((f) => (
        <Link key={f.id} to={`/figures/${f.id}`} className="strip-item">{f.name ? <Face figure={f} size="face-lg" /> : <span className="portrait face-lg skeleton" />}<span>{f.name && name(f.name)}</span></Link>
      ))}
    </section>
  );
}
