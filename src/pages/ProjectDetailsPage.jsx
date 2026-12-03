import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { useResearchLab } from "../hooks/useResearchLab";
import { useAsync } from "../hooks/useAsync";
import { getFigures } from "../api/figuresApi";
import { useDebounce } from "../hooks/useDebounce";
import { useToast } from "../components/Toast";
import { PROJECT_STATUS, PROJECT_TYPES } from "../services/projectsService";
import { centuryLabel, citation, yearLabel, yearsLabel, MAX_FIGURES } from "../lib/lifespan";
import Timeline from "../components/Timeline";
import { Empty, ErrorState, PageHead, Spinner, Stat } from "../components/ui";

function Picker({ lab, toast }) {
  const [text, setText] = useState(""), q = useDebounce(text, 350);
  const found = useAsync(q.trim().length >= 2 ? `pick?${q.trim()}` : null, () => getFigures({ q: q.trim(), limit: 12, sort: "name" }), { enabled: q.trim().length >= 2 });
  const add = async (f) => { try { const r = await lab.add(f); toast(`«${f.name}» қосылды: барлығы ${r.analysis.pairs.length} кездесу мүмкіндігі.`); } catch (e) { toast(typeof e === "string" ? e : e.message, "error"); } };
  return (
    <section className="card picker"><h2>Тұлға қосу</h2>
      <input type="search" aria-label="Тұлға іздеу" placeholder="Атын жазыңыз, мысалы: Абай" value={text} onChange={(e) => setText(e.target.value)} />
      {found.loading && <p className="muted">Іздеп жатыр…</p>}{found.error && <ErrorState error={found.error} onRetry={found.reload} />}
      {found.data && <ul className="pick-list">{found.data.data.map((f) => { const why = lab.whyNot(f); return <li key={f.id}><span><strong>{f.name}</strong> <span className="muted">{yearsLabel(f)}</span></span><button type="button" className="btn small" disabled={Boolean(why) || lab.busy} title={why || ""} onClick={() => add(f)}>{lab.project.figureIds?.includes(f.id) ? "Қосылған" : "+ Қосу"}</button></li>; })}{!found.data.data.length && <li className="muted">Табылмады.</li>}</ul>}
    </section>
  );
}

export default function ProjectDetailsPage() {
  const { projectId } = useParams(), lab = useResearchLab(projectId), toast = useToast(), [pick, setPick] = useState(null);
  const a = lab.analysis, name = (id) => lab.byId[id]?.name ?? "…";
  const cites = useMemo(() => lab.figures.map((f, i) => citation(f, `https://kk.wikipedia.org/wiki/${encodeURIComponent(f.name.replaceAll(" ", "_"))}`, i)), [lab.figures]);
  if (lab.notFound) return <Empty title="Жоба табылмады" action={<Link className="btn" to="/projects">Жобаларыма оралу</Link>}>Ол өшірілген немесе басқа аккаунтқа тиесілі.</Empty>;
  if (!lab.project) return <Spinner />;
  const p = lab.project, remove = async (f) => { try { await lab.remove(f.id); toast(`«${f.name}» жобадан алынды.`); } catch (e) { toast(e.message, "error"); } };
  return (
    <>
      <Link to="/projects" className="back">← Жобаларым</Link>
      <PageHead title={p.title} sub={[PROJECT_TYPES[p.type], PROJECT_STATUS[p.status], p.dueDate && `мерзімі ${p.dueDate}`].filter(Boolean).join(" · ")} />
      {p.question && <p className="question">«{p.question}»</p>}
      <div className="lab">
        <div className="lab-main">
          {!a || !a.count ? <Empty title="Жоба бос">Оң жақтан тұлғаларды қосыңыз. Екі тұлға қосылғаннан кейін зертхана кездесу мүмкіндігін есептейді.</Empty> : (
            <>
              <div className="stats four"><Stat label="Тұлғалар" value={`${a.count}/${MAX_FIGURES}`} /><Stat accent label="Кездесе алатын жұптар" value={a.pairs.length} /><Stat label="Уақыт аралығы" value={`${a.span} жыл`} sub={`${yearLabel(a.from)} – ${yearLabel(a.to)}`} /><Stat label="Ғасырлар" value={a.centuries.length} sub={a.centuries.map(centuryLabel).join(", ")} /></div>
              <section className="card"><h2>Уақыт сызығы</h2><Timeline figures={lab.figures} highlight={pick ? [pick.a, pick.b] : []} /></section>
              <section className="card"><h2>Кім кіммен кездесе алды?</h2>{!a.pairs.length ? <p className="muted">Бұл жобадағы тұлғалардың ешқайсысы бір уақытта өмір сүрмеген.</p> : <ul className="pairs">{a.pairs.map((x) => <li key={`${x.a}-${x.b}`}><button type="button" className={`pair ${pick?.a === x.a && pick?.b === x.b ? "on" : ""}`} onClick={() => setPick(x)}><span><b>{name(x.a)}</b> ↔ <b>{name(x.b)}</b></span><span className="muted">{x.years} жыл бірге · {yearLabel(x.from)}–{yearLabel(x.to)}{x.approx ? " · шамамен" : ""}</span></button></li>)}</ul>}
                {a.apart.length > 0 && <details><summary>Кездесе алмағандар ({a.apart.length})</summary><ul className="pairs">{a.apart.slice(0, 20).map((x) => <li key={`${x.a}-${x.b}`} className="apart"><span><b>{name(x.a)}</b> · <b>{name(x.b)}</b></span><span className="muted">арасында {x.gap} жыл</span></li>)}</ul></details>}
              </section>
              <section className="card"><h2>Дереккөздер</h2><ol className="cites">{cites.map((c) => <li key={c}>{c.replace(/^\d+\.\s/, "")}</li>)}</ol><button type="button" className="btn small" onClick={() => navigator.clipboard?.writeText(cites.join("\n")).then(() => toast("Тізім көшірілді."), () => toast("Көшіру мүмкін болмады.", "error"))}>Тізімді көшіру</button></section>
            </>
          )}
        </div>
        <aside className="lab-side">
          <Picker lab={lab} toast={toast} />
          <section className="card"><h2>Жобадағы тұлғалар</h2>{lab.busy && <p className="muted" role="status">Есептеліп жатыр…</p>}{!lab.figures.length ? <p className="muted">Әзірге жоқ.</p> : <ul className="members">{lab.figures.map((f) => <li key={f.id}><Link to={`/figures/${f.id}`}>{f.name}</Link><button type="button" className="icon-btn" aria-label={`${f.name}: жобадан алу`} disabled={lab.busy} onClick={() => remove(f)}>✕</button></li>)}</ul>}</section>
        </aside>
      </div>
    </>
  );
}
