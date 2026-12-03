import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { useDebounce } from "../hooks/useDebounce";
import { useFigures, useMeta } from "../hooks/useFigures";
import { useFavorites } from "../hooks/useFavorites";
import { PAGE_SIZES, SORTS } from "../api/figuresApi";
import { centuryLabel } from "../lib/lifespan";
import FigureCard from "../components/FigureCard";
import { Empty, ErrorState, PageHead, Pagination, Saved, Spinner } from "../components/ui";

const KEYS = ["q", "era", "category", "century", "aliveIn", "dates", "minLifespan", "sort", "order", "page", "limit"];
const DEFAULTS = { q: "", era: "", category: "", century: "", aliveIn: "", dates: "", minLifespan: "", sort: "birthYear", order: "asc", page: "1", limit: "12" };
const CENTURIES = [-6, -5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
const SORT_LABEL = { name: "Аты", birthYear: "Туған жылы", deathYear: "Қайтыс болған жылы", lifespan: "Өмір ұзақтығы" };

export default function FiguresPage() {
  const [sp, setSp] = useSearchParams();
  const params = useMemo(() => Object.fromEntries(KEYS.map((k) => [k, sp.get(k) ?? DEFAULTS[k]])), [sp]); // the URL is the single source of truth
  const [text, setText] = useState(params.q), q = useDebounce(text, 400), [open, setOpen] = useState(false); // open: filters on small screens
  const { data, loading, error, reload, saved } = useFigures(params), meta = useMeta(), fav = useFavorites();

  const update = useCallback((patch, { keepPage = false } = {}) => setSp((cur) => {
    const n = new URLSearchParams(cur); Object.entries(patch).forEach(([k, v]) => (v === "" || v === DEFAULTS[k] ? n.delete(k) : n.set(k, String(v)))); if (!keepPage) n.delete("page"); return n;
  }, { replace: !("page" in patch) }), [setSp]);
  useEffect(() => { if (q.trim() !== params.q) update({ q: q.trim() }); }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setText((t) => (t.trim() === params.q ? t : params.q)); }, [params.q]); // back / forward
  const active = KEYS.filter((k) => !["sort", "order", "page", "limit", "q"].includes(k) && params[k] !== DEFAULTS[k]).length;
  const sel = (k) => ({ value: params[k], onChange: (e) => update({ [k]: e.target.value }) });

  return (
    <>
      <PageHead title="Тарихи тұлғалар" sub={`${meta.data?.total ?? 140} тұлға: ежелгі дәуірден XX ғасырға дейін. Сүзгілер мен іздеу серверде орындалады.`} />
      <section className={`panel filters ${open ? "open" : ""}`} aria-label="Іздеу мен сүзгілер">
        <div className="search"><label className="sr" htmlFor="q">Іздеу</label><input id="q" type="search" placeholder="Аты немесе сипаттамасы бойынша іздеу…" value={text} onChange={(e) => setText(e.target.value)} /><button type="button" className="btn filters-toggle" aria-expanded={open} aria-controls="filter-body" onClick={() => setOpen((o) => !o)}>Сүзгілер{active ? ` (${active})` : ""}</button></div>
        <div id="filter-body" className="filter-body">
        <div className="filter-grid">
          <label>Дәуір<select {...sel("era")}><option value="">Барлығы</option>{meta.data?.eras.map((e) => <option key={e}>{e}</option>)}</select></label>
          <label>Санат<select {...sel("category")}><option value="">Барлығы</option>{meta.data?.categories.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label>Ғасыр<select {...sel("century")}><option value="">Барлығы</option>{CENTURIES.map((c) => <option key={c} value={c}>{centuryLabel(c)}</option>)}</select></label>
          <label>Осы жылы өмір сүрген<input type="number" inputMode="numeric" placeholder="мысалы 1845" value={params.aliveIn} onChange={(e) => update({ aliveIn: e.target.value.replace(/[^\d-]/g, "").slice(0, 5) })} /></label>
          <label>Жылдары<select {...sel("dates")}><option value="">Барлығы</option><option value="exact">Екеуі де белгілі</option><option value="approx">Шамамен</option></select></label>
          <label>Кемінде (жыл өмір сүрген)<select {...sel("minLifespan")}><option value="">Маңызды емес</option>{[30, 50, 70, 80].map((n) => <option key={n} value={n}>{n}+</option>)}</select></label>
        </div>
        <div className="toolbar">
          <label>Сұрыптау<select {...sel("sort")}>{SORTS.map((s) => <option key={s} value={s}>{SORT_LABEL[s]}</option>)}</select></label>
          <button type="button" className="btn" onClick={() => update({ order: params.order === "asc" ? "desc" : "asc" }, { keepPage: true })} aria-label="Ретін ауыстыру">{params.order === "asc" ? "↑ Өсу" : "↓ Кему"}</button>
          <label>Бетте<select value={params.limit} onChange={(e) => update({ limit: e.target.value })}>{PAGE_SIZES.map((n) => <option key={n}>{n}</option>)}</select></label>
          {active > 0 && <button type="button" className="btn ghost" onClick={() => { setText(""); setSp({}); }}>Сүзгіні тазалау ({active})</button>}
        </div>
        </div>
      </section>
      <Saved at={saved} />
      <div aria-live="polite" className="results-meta">{data && !error && `Табылды: ${data.total}`}{loading && data && " · жаңартылып жатыр…"}</div>
      {error ? <ErrorState error={error} onRetry={reload} /> : !data ? <Spinner /> : data.total === 0 ? <Empty title="Ештеңе табылмады" action={<button type="button" className="btn" onClick={() => { setText(""); setSp({}); }}>Сүзгіні тазалау</button>}>Іздеу сөзін немесе сүзгілерді өзгертіп көріңіз.</Empty> : (
        <>
          <div className={`grid ${loading ? "dim" : ""}`}>{data.data.map((f) => <FigureCard key={f.id} figure={f} favorite={fav.isFavorite(f.id)} onFavorite={fav.toggle} />)}</div>
          <Pagination page={data.page} totalPages={data.totalPages} onPage={(p) => { update({ page: p }, { keepPage: true }); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
        </>
      )}
    </>
  );
}
