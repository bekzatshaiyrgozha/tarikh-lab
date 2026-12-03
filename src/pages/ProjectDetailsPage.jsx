import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { useResearchLab } from "../hooks/useResearchLab";
import { useAsync } from "../hooks/useAsync";
import { getFigures } from "../api/figuresApi";
import { useDebounce } from "../hooks/useDebounce";
import { useToast } from "../components/Toast";
import { PROJECT_STATUS, PROJECT_TYPES } from "../services/projectsService";
import { centuryLabel, citation, yearLabel, yearsLabel, MAX_FIGURES } from "../lib/lifespan";
import { message } from "../lib/message";
import { useI18n } from "../i18n/I18n";
import Timeline from "../components/Timeline";
import { Face } from "../components/Faces";
import { Empty, ErrorState, PageHead, Spinner, Stat } from "../components/ui";

function Picker({ lab, toast }) {
  const { t, name } = useI18n(), [text, setText] = useState(""), q = useDebounce(text, 350);
  const found = useAsync(q.trim().length >= 2 ? `pick?${q.trim()}` : null, () => getFigures({ q: q.trim(), limit: 12, sort: "name" }), { enabled: q.trim().length >= 2 });
  const add = async (f) => { try { const r = await lab.add(f); toast(t("«{name}» қосылды: барлығы {n} кездесу мүмкіндігі.", { name: name(f.name), n: r.analysis.pairs.length })); } catch (e) { toast(message(e, t), "error"); } };
  return (
    <section className="card picker"><h2>{t("Тұлға қосу")}</h2>
      <input type="search" aria-label={t("Тұлға іздеу")} placeholder={t("Атын жазыңыз, мысалы: Абай")} value={text} onChange={(e) => setText(e.target.value)} />
      {found.loading && <p className="muted">{t("Іздеп жатыр…")}</p>}{found.error && <ErrorState error={found.error} onRetry={found.reload} />}
      {found.data && <ul className="pick-list">{found.data.data.map((f) => { const why = lab.whyNot(f); return <li key={f.id}><Face figure={f} /><span className="pick-text"><strong>{name(f.name)}</strong><span className="muted">{t(yearsLabel(f))}</span></span><button type="button" className="btn small" disabled={Boolean(why) || lab.busy} title={why ? message(why, t) : ""} onClick={() => add(f)}>{lab.project.figureIds?.includes(f.id) ? t("Қосылған") : `+ ${t("Қосу")}`}</button></li>; })}{!found.data.data.length && <li className="muted">{t("Табылмады.")}</li>}</ul>}
      {!found.data && !found.loading && <p className="muted small">{t("Кемінде 2 әріп жазыңыз.")}</p>}
    </section>
  );
}

export default function ProjectDetailsPage() {
  const { projectId } = useParams(), lab = useResearchLab(projectId), toast = useToast(), [pick, setPick] = useState(null), { t, name, lang } = useI18n();
  const a = lab.analysis, fig = (id) => lab.byId[id];
  const cites = useMemo(() => lab.figures.map((f, i) => citation(f, i, lang, name(f.name))), [lab.figures, lang, name]);
  if (lab.notFound) return <Empty title={t("Жоба табылмады")} action={<Link className="btn" to="/projects">{t("Жобаларыма оралу")}</Link>}>{t("Ол өшірілген немесе басқа аккаунтқа тиесілі.")}</Empty>;
  if (!lab.project) return <Spinner />;
  const p = lab.project, remove = async (f) => { try { await lab.remove(f.id); toast(t("«{name}» жобадан алынды.", { name: name(f.name) })); } catch (e) { toast(message(e, t), "error"); } };
  return (
    <>
      <Link to="/projects" className="back">← {t("Жобаларым")}</Link>
      <PageHead kicker={t(PROJECT_TYPES[p.type])} title={p.title} sub={[t(PROJECT_STATUS[p.status]), p.dueDate && `${t("мерзімі")} ${p.dueDate}`].filter(Boolean).join(" · ")} />
      {p.question && <p className="question">«{p.question}»</p>}
      <div className="lab">
        <div className="lab-main">
          {!a || !a.count ? <Empty title={t("Жоба бос")}>{t("Оң жақтан тұлғаларды қосыңыз. Екі тұлға қосылғаннан кейін зертхана кездесу мүмкіндігін есептейді.")}</Empty> : (
            <>
              <div className="stats four"><Stat tone="t-ink" icon="👥" label={t("Тұлғалар")} value={`${a.count}/${MAX_FIGURES}`} /><Stat tone="t-gold" icon="↔" label={t("Кездесе алатын жұптар")} value={a.pairs.length} /><Stat tone="t-blue" icon="⧗" label={t("Уақыт аралығы")} value={t("{n} жыл", { n: a.span })} sub={t(`${yearLabel(a.from)} – ${yearLabel(a.to)}`)} /><Stat tone="t-violet" icon="Ⅹ" label={t("Ғасырлар")} value={a.centuries.length} sub={a.centuries.map((c) => t(centuryLabel(c))).join(", ")} /></div>
              <section className="card"><div className="section-head"><div><p className="kicker">{t("Нәтиже")}</p><h2>{t("Кім кіммен кездесе алды?")}</h2></div></div>
                {!a.pairs.length ? <p className="muted">{t("Бұл жобадағы тұлғалардың ешқайсысы бір уақытта өмір сүрмеген.")}</p> : <ul className="pairs">{a.pairs.map((x) => { const A = fig(x.a), B = fig(x.b); return <li key={`${x.a}-${x.b}`}><button type="button" className={`pair ${pick?.a === x.a && pick?.b === x.b ? "on" : ""}`} onClick={() => setPick(x)} aria-pressed={pick?.a === x.a && pick?.b === x.b}><span className="pair-faces">{A && <Face figure={A} />}{B && <Face figure={B} />}</span><span className="pair-names"><b>{A ? name(A.name) : "…"}</b><span>↔</span><b>{B ? name(B.name) : "…"}</b><small className="muted">{t(`${yearLabel(x.from)}–${yearLabel(x.to)}`)}{x.approx ? ` · ${t("шамамен")}` : ""}</small></span><span className="pair-years"><strong>{x.years}</strong><small>{t("жыл бірге")}</small></span></button></li>; })}</ul>}
                {a.apart.length > 0 && <details><summary>{t("Кездесе алмағандар")} ({a.apart.length})</summary><ul className="pairs">{a.apart.slice(0, 20).map((x) => <li key={`${x.a}-${x.b}`} className="apart"><span><b>{fig(x.a) ? name(fig(x.a).name) : "…"}</b> · <b>{fig(x.b) ? name(fig(x.b).name) : "…"}</b></span><span className="muted">{t("арасында {n} жыл", { n: x.gap })}</span></li>)}</ul></details>}
              </section>
              <section className="card"><div className="section-head"><div><p className="kicker">{t("Уақыт сызығы")}</p><h2>{t("Өмірлер бір осьте")}</h2></div>{pick && <button type="button" className="btn small" onClick={() => setPick(null)}>{t("Белгіні алу")}</button>}</div><Timeline figures={lab.figures} highlight={pick ? [pick.a, pick.b] : []} /></section>
              <section className="card"><div className="section-head"><div><p className="kicker">{t("Библиография")}</p><h2>{t("Дереккөздер")}</h2></div><button type="button" className="btn small" onClick={() => navigator.clipboard?.writeText(cites.join("\n")).then(() => toast(t("Тізім көшірілді.")), () => toast(t("Көшіру мүмкін болмады."), "error"))}>{t("Тізімді көшіру")}</button></div><ol className="cites">{cites.map((c) => <li key={c}>{c.replace(/^\d+\.\s/, "")}</li>)}</ol></section>
            </>
          )}
        </div>
        <aside className="lab-side">
          <Picker lab={lab} toast={toast} />
          <section className="card"><h2>{t("Жобадағы тұлғалар")}</h2>{lab.busy && <p className="muted" role="status">{t("Есептеліп жатыр…")}</p>}{!lab.figures.length ? <p className="muted">{t("Әзірге жоқ.")}</p> : <ul className="members">{lab.figures.map((f) => <li key={f.id}><Face figure={f} /><Link to={`/figures/${f.id}`}>{name(f.name)}</Link><button type="button" className="icon-btn" aria-label={t("{name}: жобадан алу", { name: name(f.name) })} disabled={lab.busy} onClick={() => remove(f)}>✕</button></li>)}</ul>}</section>
        </aside>
      </div>
    </>
  );
}
