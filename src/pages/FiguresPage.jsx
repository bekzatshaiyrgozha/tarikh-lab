import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { useDebounce } from "../hooks/useDebounce";
import { useFigures, useMeta } from "../hooks/useFigures";
import { useFavorites } from "../hooks/useFavorites";
import { PAGE_SIZES, SORTS } from "../api/figuresApi";
import { centuryLabel } from "../lib/lifespan";
import { eraColor } from "../lib/eras";
import { useI18n } from "../i18n/I18n";
import FigureCard from "../components/FigureCard";
import { Empty, ErrorState, PageHead, Pagination, Saved, Spinner } from "../components/ui";

const KEYS = ["q", "era", "category", "century", "aliveIn", "dates", "minLifespan", "sort", "order", "page", "limit"];
const DEFAULTS = { q: "", era: "", category: "", century: "", aliveIn: "", dates: "", minLifespan: "", sort: "birthYear", order: "asc", page: "1", limit: "12" };
const CENTURIES = [-6, -5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
const SORT_LABEL = { name: "Аты", birthYear: "Туған жылы", deathYear: "Қайтыс болған жылы", lifespan: "Өмір ұзақтығы" };

export default function FiguresPage() {
  const { t } = useI18n(), [sp, setSp] = useSearchParams();
  const params = useMemo(() => Object.fromEntries(KEYS.map((k) => [k, sp.get(k) ?? DEFAULTS[k]])), [sp]); // the URL is the single source of truth
  const [text, setText] = useState(params.q), q = useDebounce(text, 400), [open, setOpen] = useState(false); // open: filters on small screens
  const { data, loading, error, reload, saved } = useFigures(params), meta = useMeta(), fav = useFavorites();

  const update = useCallback((patch, { keepPage = false } = {}) => setSp((cur) => {
    const n = new URLSearchParams(cur); Object.entries(patch).forEach(([k, v]) => (v === "" || v === DEFAULTS[k] ? n.delete(k) : n.set(k, String(v)))); if (!keepPage) n.delete("page"); return n;
  }, { replace: !("page" in patch) }), [setSp]);
  useEffect(() => { if (q.trim() !== params.q) update({ q: q.trim() }); }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setText((x) => (x.trim() === params.q ? x : params.q)); }, [params.q]); // back / forward
  const active = KEYS.filter((k) => !["sort", "order", "page", "limit", "q"].includes(k) && params[k] !== DEFAULTS[k]).length;
  const sel = (k) => ({ value: params[k], onChange: (e) => update({ [k]: e.target.value }) });
  const clear = () => { setText(""); setSp({}); };
  const chips = [
    params.q && ["q", `«${params.q}»`],
    params.era && ["era", t(params.era)],
    params.category && ["category", t(params.category)],
    params.century && ["century", t(centuryLabel(Number(params.century)))],
    params.aliveIn && ["aliveIn", `${t("Осы жылы өмір сүрген")}: ${params.aliveIn}`],
    params.dates && ["dates", params.dates === "exact" ? t("Екеуі де белгілі") : t("Шамамен")],
    params.minLifespan && ["minLifespan", `${t("Жасы кемінде")} ${params.minLifespan}`],
  ].filter(Boolean);

  return (
    <>
      <PageHead kicker={t("Каталог")} title={t("Тарихи тұлғалар")} sub={t("{n} тұлға: ежелгі дәуірден XX ғасырға дейін. Іздеу мен сүзгілер серверде орындалады.", { n: meta.data?.total ?? 140 })} />
      {meta.data && <nav className="era-pills" aria-label={t("Дәуір")}>
        <button type="button" className={`era-pill ${!params.era ? "on" : ""}`} onClick={() => update({ era: "" })}>{t("Барлығы")} <b>{meta.data.total}</b></button>
        {meta.data.byEra.map((e) => <button type="button" key={e.key} style={{ "--c": eraColor(e.key) }} className={`era-pill ${params.era === e.key ? "on" : ""}`} aria-pressed={params.era === e.key} onClick={() => update({ era: params.era === e.key ? "" : e.key })}>{t(e.key)} <b>{e.count}</b></button>)}
      </nav>}
      <section className={`panel fx ${open ? "open" : ""}`} aria-label={t("Іздеу мен сүзгілер")}>
        <div className="fx-top">
          <div className="fx-search"><label className="sr" htmlFor="q">{t("Іздеу")}</label><svg className="search-i" aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg><input id="q" type="search" placeholder={t("Тұлғаны іздеу…")} value={text} onChange={(e) => setText(e.target.value)} />{text && <button type="button" className="fx-x" aria-label={t("Іздеуді тазалау")} onClick={() => setText("")}>✕</button>}</div>
          <div className="fx-sort">
            <label className="fx-inline"><span>{t("Сұрыптау")}</span><select {...sel("sort")}>{SORTS.map((s) => <option key={s} value={s}>{t(SORT_LABEL[s])}</option>)}</select></label>
            <button type="button" className="btn fx-order" onClick={() => update({ order: params.order === "asc" ? "desc" : "asc" }, { keepPage: true })} aria-label={t("Ретін ауыстыру")} title={t("Ретін ауыстыру")}>{params.order === "asc" ? "↑" : "↓"}<span>{params.order === "asc" ? t("Өсу") : t("Кему")}</span></button>
            <button type="button" className="btn fx-toggle" aria-expanded={open} aria-controls="filter-body" onClick={() => setOpen((o) => !o)}>{t("Сүзгілер")}{active ? <b>{active}</b> : null}</button>
          </div>
        </div>
        <div id="filter-body" className="fx-grid">
          <label>{t("Санат")}<select {...sel("category")}><option value="">{t("Барлығы")}</option>{meta.data?.categories.map((c) => <option key={c} value={c}>{t(c)}</option>)}</select></label>
          <label>{t("Ғасыр")}<select {...sel("century")}><option value="">{t("Барлығы")}</option>{CENTURIES.map((c) => <option key={c} value={c}>{t(centuryLabel(c))}</option>)}</select></label>
          <label>{t("Осы жылы өмір сүрген")}<input type="number" inputMode="numeric" placeholder={t("мысалы 1845")} value={params.aliveIn} onChange={(e) => update({ aliveIn: e.target.value.replace(/[^\d-]/g, "").slice(0, 5) })} /></label>
          <label>{t("Жылдары")}<select {...sel("dates")}><option value="">{t("Барлығы")}</option><option value="exact">{t("Екеуі де белгілі")}</option><option value="approx">{t("Шамамен")}</option></select></label>
          <label>{t("Жасы кемінде")}<select {...sel("minLifespan")}><option value="">{t("Маңызды емес")}</option>{[30, 50, 70, 80].map((n) => <option key={n} value={n}>{n}+</option>)}</select></label>
        </div>
      </section>
      <Saved at={saved} />
      <div className="fx-bar">
        <div aria-live="polite" className="results-meta"><strong>{data && !error ? t("Табылды: {n}", { n: data.total }) : "\u00a0"}</strong>{loading && data && <span className="muted"> · {t("жаңартылып жатыр…")}</span>}</div>
        {chips.length > 0 && <ul className="fx-chips" aria-label={t("Таңдалған сүзгілер")}>{chips.map(([k, label]) => <li key={k}><button type="button" onClick={() => { if (k === "q") setText(""); update({ [k]: "" }); }} aria-label={t("{name}: алып тастау", { name: label })}>{label}<span aria-hidden="true">✕</span></button></li>)}<li><button type="button" className="fx-clear" onClick={clear}>{t("Бәрін тазалау")}</button></li></ul>}
        <label className="fx-inline fx-limit"><span>{t("Бетте")}</span><select value={params.limit} onChange={(e) => update({ limit: e.target.value })}>{PAGE_SIZES.map((n) => <option key={n}>{n}</option>)}</select></label>
      </div>
      {error ? <ErrorState error={error} onRetry={reload} /> : !data ? <Spinner /> : data.total === 0 ? <Empty title={t("Ештеңе табылмады")} action={<button type="button" className="btn" onClick={clear}>{t("Сүзгіні тазалау")}</button>}>{t("Іздеу сөзін немесе сүзгілерді өзгертіп көріңіз.")}</Empty> : (
        <>
          <div className={`grid ${loading ? "dim" : ""}`}>{data.data.map((f) => <FigureCard key={f.id} figure={f} favorite={fav.isFavorite(f.id)} onFavorite={fav.toggle} />)}</div>
          <Pagination page={data.page} totalPages={data.totalPages} onPage={(p) => { update({ page: p }, { keepPage: true }); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
        </>
      )}
    </>
  );
}
