// Kazakh Wikipedia + Wikidata: photo, short summary and link of a figure (real public API).
// Responses are also cached by the service worker, so seen figures work offline.
const WIKIPEDIA = "https://kk.wikipedia.org/w/api.php", WIKIDATA = "https://www.wikidata.org/w/api.php";
const cache = new Map();
// Wikimedia limits how often we may ask: at most 2 requests at a time, the rest wait in a queue.
let running = 0; const queue = [];
const slot = () => new Promise((go) => { const next = () => { running++; go(() => { running--; queue.shift()?.(); }); }; running < 2 ? next() : queue.push(next); });
const call = async (base, params) => { const done = await slot(); try { return await raw(base, params); } finally { done(); } };
const raw = async (base, params) => { const r = await fetch(`${base}?${new URLSearchParams({ format: "json", origin: "*", ...params })}`); if (!r.ok) throw new Error(`Wikipedia ${r.status}`); return r.json(); };
const COMMON = { action: "query", formatversion: "2", redirects: "1", prop: "pageimages|pageprops|extracts|info", piprop: "thumbnail", pithumbsize: "480", ppprop: "wikibase_item", exintro: "1", explaintext: "1", exsentences: "3", inprop: "url" };
const claims = async (id, property) => { const d = await call(WIKIDATA, { action: "wbgetclaims", entity: id, property }); return ((d.claims && d.claims[property]) || []).filter((c) => c.mainsnak.datavalue).map((c) => c.mainsnak.datavalue.value); };

/**
 * @returns {Promise<{photo: string|null, summary: string, url: string}>}
 * Throws only on network problems; a missing article gives empty fields.
 */
async function load(name, birthYear) {
  const searchUrl = `https://kk.wikipedia.org/w/index.php?search=${encodeURIComponent(name)}`;
  let page = (await call(WIKIPEDIA, { ...COMMON, titles: name })).query.pages[0], exact = true;
  if (page.missing) { const found = await call(WIKIPEDIA, { ...COMMON, generator: "search", gsrsearch: name, gsrlimit: "1" }); page = found.query?.pages?.[0]; exact = false; if (!page) return { photo: null, summary: "", url: searchUrl }; }
  const id = page.pageprops?.wikibase_item;
  if (id) {
    if (!(await claims(id, "P31")).some((t) => t.id === "Q5")) return { photo: null, summary: "", url: searchUrl }; // not a person
    if (!exact && birthYear != null) { const b = await claims(id, "P569"); if (b.length && Math.abs(parseInt(b[0].time.slice(0, 5), 10) - birthYear) > 3) return { photo: null, summary: "", url: searchUrl }; }
  }
  let photo = page.thumbnail?.source ?? null;
  if (!photo && id) { const files = await claims(id, "P18"); if (files.length) photo = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(files[0])}?width=480`; }
  return { photo, summary: page.extract || "", url: page.fullurl || searchUrl };
}
export function getWiki(name, birthYear) {
  if (!cache.has(name)) cache.set(name, load(name, birthYear).catch((e) => { cache.delete(name); throw e; }));
  return cache.get(name);
}

// Small photos for list cards: all names of a page in ONE request (titles=A|B|C), collected for 30 ms.
const thumbs = new Map(); let waiting = [], timer = 0;
async function flush() {
  const names = [...new Set(waiting.map((w) => w.name))], jobs = waiting; waiting = []; timer = 0;
  try {
    const d = await call(WIKIPEDIA, { action: "query", formatversion: "2", redirects: "1", prop: "pageimages", piprop: "thumbnail", pithumbsize: "360", titles: names.join("|") });
    const alias = Object.fromEntries([...(d.query.normalized || []), ...(d.query.redirects || [])].map((x) => [x.to, x.from]));
    const found = {}; for (const pg of d.query.pages || []) { let t = pg.title; const src = pg.thumbnail?.source ?? null; found[t] = src; while (alias[t]) { t = alias[t]; found[t] = src; } }
    jobs.forEach((j) => j.ok(found[j.name] ?? null));
  } catch (e) { jobs.forEach((j) => j.fail(e)); names.forEach((n) => thumbs.delete(n)); }
}
export function getThumb(name) {
  if (!thumbs.has(name)) thumbs.set(name, new Promise((ok, fail) => { waiting.push({ name, ok, fail }); if (waiting.length >= 40) { clearTimeout(timer); flush(); } else if (!timer) timer = setTimeout(flush, 30); }));
  return thumbs.get(name);
}
