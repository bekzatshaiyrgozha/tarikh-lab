// Business rules about time. Pure functions: no React, no API, easy to test and to explain.

export const APPROX_LIFE = 60; // when only one year is known, we assume a life of about 60 years

/** A figure's lifetime as [from, to] with a flag if any year was estimated. */
export function lifespan(f) {
  const b = f.birthYear, d = f.deathYear;
  if (b != null && d != null) return { from: b, to: d, approx: false };
  if (b != null) return { from: b, to: b + APPROX_LIFE, approx: true };
  if (d != null) return { from: d - APPROX_LIFE, to: d, approx: true };
  return null;
}

export const yearLabel = (y) => (y == null ? "?" : y < 0 ? `б.з.д. ${-y}` : String(y)); // the UI swaps "б.з.д." for "до н. э." / "BC"
export const century = (y) => (y == null ? null : y > 0 ? Math.ceil(y / 100) : -Math.ceil(-y / 100));
export const centuryLabel = (c) => (c == null ? "—" : c > 0 ? `${toRoman(c)} ғ.` : `б.з.д. ${toRoman(-c)} ғ.`);
export const age = (f) => (f.birthYear != null && f.deathYear != null ? f.deathYear - f.birthYear : null);
export function yearsLabel(f) { const l = lifespan(f); if (!l) return "жылдары белгісіз"; return `${f.birthYear == null ? "~" : ""}${yearLabel(f.birthYear ?? l.from)} – ${f.deathYear == null ? "~" : ""}${yearLabel(f.deathYear ?? l.to)}`; }
function toRoman(n) { const m = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]; let s = ""; for (const [v, r] of [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], ...m]) while (n >= v) { s += r; n -= v; } return s; }

/** How many years two figures lived at the same time (0 = never). */
export function overlap(a, b) {
  const x = lifespan(a), y = lifespan(b); if (!x || !y) return { years: 0, from: null, to: null, approx: true };
  const from = Math.max(x.from, y.from), to = Math.min(x.to, y.to);
  return { years: Math.max(0, to - from), from: to > from ? from : null, to: to > from ? to : null, approx: x.approx || y.approx };
}

/**
 * The contemporaries engine. Given the figures of a research project it returns:
 *  - pairs that could have met (sorted by years lived together),
 *  - pairs that never could (with the gap in years),
 *  - the time span of the project and the centuries it covers.
 */
export function analyze(figures) {
  const pairs = [], apart = [];
  for (let i = 0; i < figures.length; i++) for (let j = i + 1; j < figures.length; j++) {
    const a = figures[i], b = figures[j], o = overlap(a, b);
    if (o.years > 0) pairs.push({ a: a.id, b: b.id, years: o.years, from: o.from, to: o.to, approx: o.approx });
    else { const x = lifespan(a), y = lifespan(b); if (x && y) apart.push({ a: a.id, b: b.id, gap: Math.max(x.from, y.from) - Math.min(x.to, y.to), approx: x.approx || y.approx }); }
  }
  pairs.sort((p, q) => q.years - p.years); apart.sort((p, q) => q.gap - p.gap);
  const spans = figures.map(lifespan).filter(Boolean);
  const from = spans.length ? Math.min(...spans.map((s) => s.from)) : null, to = spans.length ? Math.max(...spans.map((s) => s.to)) : null;
  const centuries = from == null ? [] : [...new Set(spans.flatMap((s) => { const out = []; for (let c = century(s.from); c <= century(s.to); c++) if (c !== 0) out.push(c); return out; }))].sort((p, q) => p - q);
  return { count: figures.length, pairs, apart, from, to, span: from == null ? 0 : to - from, centuries, approx: spans.some((s) => s.approx) };
}

/** Why a figure may not be added to a project. Returns { key, vars } (a translatable message) or null. */
export const MAX_FIGURES = 15;
export function canAdd(project, figure) {
  if (!project || !figure) return { key: "Жоба немесе тұлға табылмады." };
  if ((project.figureIds || []).includes(figure.id)) return { key: "«{name}» бұл жобада бар.", vars: { name: figure.name } };
  if ((project.figureIds || []).length >= MAX_FIGURES) return { key: "Бір жобада {n} тұлғадан аспайды.", vars: { n: MAX_FIGURES } };
  if (!lifespan(figure)) return { key: "Бұл тұлғаның өмір жылдары белгісіз, уақыт сызығына қосу мүмкін емес." };
  return null;
}

/** A short citation in the style of a student bibliography. */
const CITE = {
  kk: (n, url, d) => `${n} // Уикипедия — еркін энциклопедия. URL: ${url} (қаралған күні: ${d}).`,
  ru: (n, url, d) => `${n} // Википедия — свободная энциклопедия (на казахском языке). URL: ${url} (дата обращения: ${d}).`,
  en: (n, url, d) => `${n}. In: Wikipedia, the free encyclopedia (Kazakh edition). URL: ${url} (accessed ${d}).`,
};
/** One bibliography line; the link stays readable (Cyrillic, not %D0%B0…). */
export const citation = (f, i, lang = "kk", shownName = f.name) => `${i + 1}. ${(CITE[lang] || CITE.kk)(shownName, `https://kk.wikipedia.org/wiki/${f.name.replaceAll(" ", "_")}`, new Date().toLocaleDateString("ru-RU"))}`;
