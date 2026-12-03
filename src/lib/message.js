// Turns any error (a {key, vars} rule message, an Error, or a string) into text in the current language.
export const message = (e, t) => (e && typeof e === "object" && "key" in e ? t(e.key, e.vars) : t(e?.message || String(e || "")));
