import { useState } from "react";
import { useThumb, useWiki } from "../hooks/useFigures";
import { useI18n } from "../i18n/I18n";
const initials = (n) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
/** Photo from Wikipedia when there is one, initials otherwise. */
export default function Portrait({ figure, size = "md" }) {
  const small = ["sm", "card", "face", "face-lg", "face-xl"].includes(size), thumb = useThumb(small ? figure : null), wiki = useWiki(small ? null : figure), photo = small ? thumb.data : wiki.data?.photo, [broken, setBroken] = useState(false), { name } = useI18n();
  return <span className={`portrait ${size}`} aria-hidden={small}>{photo && !broken ? <img src={photo} alt={small ? "" : figure.name} loading="lazy" crossOrigin="anonymous" onError={() => setBroken(true)} /> : <span className="initials">{initials(name(figure.name))}</span>}</span>;
}
