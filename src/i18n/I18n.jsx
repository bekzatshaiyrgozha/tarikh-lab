import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { storage } from "../services/storage";
import DICT from "./dict.json";
import { latin } from "../lib/latin";

// UI language: Kazakh (source), Russian, English. Keys are the Kazakh texts; {name} marks a value.
export const LANGS = { kk: "ҚАЗ", ru: "РУС", en: "ENG" };
const KEY = "tarikh-lab:lang";
// Kazakh is the main language of the project; the choice is remembered on this device.
const guess = () => "kk";
const Ctx = createContext(null);


// Years and centuries inside generated text: "б.з.д. 530" → "530 до н. э." / "530 BC", "XIX ғ." → "XIX в." / "XIX c."
function dates(lang, s) {
  if (typeof s !== "string" || !/б\.з\.д\.|ғ\.|белгісіз/.test(s)) return s;
  const bc = lang === "ru" ? " до н. э." : " BC", c = lang === "ru" ? " в." : " c.";
  return s.replace(/б\.з\.д\. ([IVXLC]+) ғ\./g, `$1${c}${bc}`).replace(/б\.з\.д\. (\d+)/g, `$1${bc}`).replace(/([IVXLC]+) ғ\./g, `$1${c}`).replace("жылдары белгісіз", lang === "ru" ? "годы неизвестны" : "years unknown");
}
export function translate(lang, text, vars) {
  if (text == null) return "";
  let out = lang === "kk" ? text : DICT[text]?.[lang] ?? dates(lang, text);
  if (vars) out = out.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
  return out;
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => storage.get(KEY, null) || guess());
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = useCallback((l) => { storage.set(KEY, l); setLangState(l); }, []);
  const value = useMemo(() => ({ lang, setLang, t: (s, v) => translate(lang, s, v), name: (n) => (lang === "en" ? latin(n) : n) }), [lang, setLang]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
// eslint-disable-next-line react-refresh/only-export-components
export const useI18n = () => useContext(Ctx);
