import { useMemo } from "react";
import { useAsync } from "./useAsync";
import { getContemporaries, getFigure, getFigures, getMeta, getTimeline } from "../api/figuresApi";
import { getThumb, getWiki } from "../api/wikiApi";

/** List with server-side search, filters, sorting and pagination. `params` come from the URL. */
export function useFigures(params) {
  const key = useMemo(() => `figures?${new URLSearchParams(Object.entries(params).filter(([, v]) => v !== "" && v != null))}`, [params]);
  return useAsync(key, () => getFigures(params), { persist: true });
}
export const useFigure = (id) => useAsync(`figure/${id}`, () => getFigure(id), { persist: true });
export const useContemporaries = (id) => useAsync(`contemporaries/${id}`, () => getContemporaries(id), { persist: true });
export const useMeta = () => useAsync("meta", getMeta, { persist: true });
export const useWiki = (figure) => useAsync(figure ? `wiki/${figure.name}` : null, () => getWiki(figure.name, figure.birthYear), { enabled: Boolean(figure) });
export const useThumb = (figure) => useAsync(figure ? `thumb/${figure.name}` : null, () => getThumb(figure.name), { enabled: Boolean(figure) });
export const useTimeline = () => useAsync("timeline", getTimeline, { persist: true });
