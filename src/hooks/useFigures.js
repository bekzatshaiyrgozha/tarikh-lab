import { useMemo } from "react";
import { useAsync } from "./useAsync";
import { getContemporaries, getFigure, getFigures, getMeta } from "../api/figuresApi";
import { getThumb, getWiki } from "../api/wikiApi";

/** List with server-side search, filters, sorting and pagination. `params` come from the URL. */
export function useFigures(params) {
  const key = useMemo(() => `figures?${new URLSearchParams(Object.entries(params).filter(([, v]) => v !== "" && v != null))}`, [params]);
  return useAsync(key, () => getFigures(params));
}
export const useFigure = (id) => useAsync(`figure/${id}`, () => getFigure(id));
export const useContemporaries = (id) => useAsync(`contemporaries/${id}`, () => getContemporaries(id));
export const useMeta = () => useAsync("meta", getMeta);
export const useWiki = (figure) => useAsync(figure ? `wiki/${figure.name}` : null, () => getWiki(figure.name, figure.birthYear), { enabled: Boolean(figure) });
export const useThumb = (figure) => useAsync(figure ? `thumb/${figure.name}` : null, () => getThumb(figure.name), { enabled: Boolean(figure) });
