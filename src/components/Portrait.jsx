import { useState } from "react";
import { useThumb, useWiki } from "../hooks/useFigures";
const initials = (n) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join("");
/** Photo from Wikipedia when there is one, initials otherwise. */
export default function Portrait({ figure, size = "md" }) {
  const small = size === "sm" || size === "card", thumb = useThumb(small ? figure : null), wiki = useWiki(small ? null : figure), photo = small ? thumb.data : wiki.data?.photo, [broken, setBroken] = useState(false);
  return <span className={`portrait ${size}`} aria-hidden={small}>{photo && !broken ? <img src={photo} alt={size === "sm" ? "" : figure.name} loading="lazy" crossOrigin="anonymous" onError={() => setBroken(true)} /> : <span className="initials">{initials(figure.name)}</span>}</span>;
}
