// "Server" for the figures: the course Fake API, extended.
// Every function returns a Promise after a random delay and may fail like a real network.
// Search, filters, sorting and pagination run HERE, never on an already fetched page in the UI.
import { CATEGORIES, ERAS, initialFigures } from "../data/figures";
import { century, lifespan, overlap } from "../lib/lifespan";
import { loose } from "../lib/latin";

export const API_CONFIG = { minDelay: 250, maxDelay: 750, errorChance: 0.02 };
export const SORTS = ["name", "birthYear", "deathYear", "lifespan"];
export const PAGE_SIZES = [12, 24, 48];

/**
 * @typedef {Object} Figure
 * @property {number} id
 * @property {string} name
 * @property {number|null} birthYear  negative = BC, null = unknown
 * @property {number|null} deathYear
 * @property {string} era            one of ERAS
 * @property {string} category       one of CATEGORIES
 * @property {string} description
 * @property {number|null} lifespan  years lived, null if a year is unknown
 * @property {number|null} birthCentury
 * @property {boolean} datesExact    both years known
 */
const toFigure = (f) => ({ ...f, lifespan: f.birthYear != null && f.deathYear != null ? f.deathYear - f.birthYear : null, birthCentury: century(f.birthYear ?? f.deathYear), datesExact: f.birthYear != null && f.deathYear != null });
const DB = initialFigures.map(toFigure);

export class ApiError extends Error { constructor(message, status = 500) { super(message); this.name = "ApiError"; this.status = status; } }

function request(work) {
  const { minDelay, maxDelay } = API_CONFIG, wait = minDelay + Math.random() * (maxDelay - minDelay);
  const fail = typeof location !== "undefined" && new URLSearchParams(location.search).has("fail");
  return new Promise((resolve, reject) => setTimeout(() => {
    if (typeof navigator !== "undefined" && navigator.onLine === false) return reject(new ApiError("Интернет жоқ. Сервер қолжетімсіз.", 0));
    if (fail || Math.random() < API_CONFIG.errorChance) return reject(new ApiError("Сервер уақытша жауап бермеді. Қайталап көріңіз.", 503));
    try { resolve(structuredClone(work())); } catch (e) { reject(e); }
  }, wait));
}
const norm = (s) => String(s ?? "").toLocaleLowerCase("kk").normalize("NFC");

/**
 * GET /figures?q=&era=&category=&century=&aliveIn=&dates=&minLifespan=&sort=&order=&page=&limit=
 * @returns {Promise<{data: Figure[], total: number, page: number, limit: number, totalPages: number}>}
 */
export function getFigures(params = {}) {
  return request(() => {
    const p = { q: "", era: "", category: "", century: "", aliveIn: "", dates: "", minLifespan: "", sort: "birthYear", order: "asc", page: 1, limit: 12, ...params };
    let list = DB;
    if (p.q.trim()) { const q = norm(p.q.trim()); const lq = loose(q); list = list.filter((f) => norm(f.name).includes(q) || norm(f.description).includes(q) || (lq.length > 1 && loose(f.name).includes(lq))); }
    if (p.era) list = list.filter((f) => f.era === p.era);
    if (p.category) list = list.filter((f) => f.category === p.category);
    if (p.century !== "" && p.century != null) { const c = Number(p.century); list = list.filter((f) => { const s = lifespan(f); return s && century(s.from) <= c && c <= century(s.to); }); }
    if (p.aliveIn !== "" && p.aliveIn != null) { const y = Number(p.aliveIn); list = list.filter((f) => { const s = lifespan(f); return s && s.from <= y && y <= s.to; }); }
    if (p.dates === "exact") list = list.filter((f) => f.datesExact); if (p.dates === "approx") list = list.filter((f) => !f.datesExact);
    if (Number(p.minLifespan) > 0) list = list.filter((f) => f.lifespan != null && f.lifespan >= Number(p.minLifespan));
    const key = SORTS.includes(p.sort) ? p.sort : "birthYear", dir = p.order === "desc" ? -1 : 1;
    const val = (f) => (key === "name" ? f.name : key === "lifespan" ? f.lifespan : key === "birthYear" ? (f.birthYear ?? lifespan(f)?.from) : (f.deathYear ?? lifespan(f)?.to));
    list = [...list].sort((a, b) => { const x = val(a), y = val(b); if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1; return (typeof x === "string" ? x.localeCompare(y, "kk") : x - y) * dir; });
    const limit = PAGE_SIZES.includes(Number(p.limit)) ? Number(p.limit) : 12, total = list.length, totalPages = Math.max(1, Math.ceil(total / limit)), page = Math.min(Math.max(1, Number(p.page) || 1), totalPages);
    return { data: list.slice((page - 1) * limit, page * limit), total, page, limit, totalPages };
  });
}

/** GET /figures/:id */
export function getFigure(id) {
  return request(() => { const f = DB.find((x) => x.id === Number(id)); if (!f) throw new ApiError("Мұндай тұлға жоқ.", 404); return f; });
}

/** GET /figures?ids=1,2,3 — several figures at once (used by research projects) */
export function getFiguresByIds(ids = []) {
  return request(() => ids.map((id) => DB.find((x) => x.id === Number(id))).filter(Boolean));
}

/** GET /figures/:id/contemporaries — who lived at the same time, sorted by years together */
export function getContemporaries(id, limit = 8) {
  return request(() => {
    const f = DB.find((x) => x.id === Number(id)); if (!f) throw new ApiError("Мұндай тұлға жоқ.", 404);
    return DB.filter((x) => x.id !== f.id).map((x) => ({ figure: x, ...overlap(f, x) })).filter((x) => x.years > 0).sort((a, b) => b.years - a.years).slice(0, limit);
  });
}

/** GET /timeline — every figure's lifetime in one light list (for the river of time on the home page) */
export function getTimeline() {
  return request(() => DB.map((f) => { const s = lifespan(f); return s && { id: f.id, name: f.name, era: f.era, category: f.category, from: s.from, to: s.to, approx: s.approx }; }).filter(Boolean));
}

/** GET /meta — lists for the filters and numbers for the dashboard */
export function getMeta() {
  return request(() => ({ eras: ERAS, categories: CATEGORIES, total: DB.length, byEra: ERAS.map((e) => ({ key: e, count: DB.filter((f) => f.era === e).length })), byCategory: CATEGORIES.map((c) => ({ key: c, count: DB.filter((f) => f.category === c).length })), exact: DB.filter((f) => f.datesExact).length }));
}
