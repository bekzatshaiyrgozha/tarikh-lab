import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useContemporaries, useFigure, useWiki } from "../hooks/useFigures";
import { useFavorites } from "../hooks/useFavorites";
import { useProjects } from "../hooks/useResearchLab";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import { age, centuryLabel, lifespan, yearLabel, yearsLabel } from "../lib/lifespan";
import Portrait from "../components/Portrait";
import { eraColor } from "../lib/eras";
import { pos } from "../components/TimeRiver";
import { ErrorState, Saved, Spinner } from "../components/ui";

function AddToProject({ figure }) {
  const { user } = useAuth(), toast = useToast(), nav = useNavigate();
  if (!user) return <p className="muted">Жобаға қосу үшін <Link to={`/login?next=/figures/${figure.id}`}>кіріңіз</Link>.</p>;
  return <AddForm figure={figure} toast={toast} nav={nav} />;
}
function AddForm({ figure, toast, nav }) {
  const { items, status, addTo } = useProjects(), [pid, setPid] = useState(""), [busy, setBusy] = useState(false);
  if (status === "loading" || status === "idle") return <p className="muted">Жобалар жүктеліп жатыр…</p>;
  if (!items.length) return <p className="muted">Әлі жоба жоқ. <Link to="/projects?new=1">Жоба ашыңыз</Link>.</p>;
  const go = async (e) => { e.preventDefault(); const project = items.find((p) => p.id === (pid || items[0].id)); setBusy(true); try { const r = await addTo(project, figure); toast(`«${figure.name}» қосылды: ${r.analysis.pairs.length} кездесу мүмкіндігі табылды.`); nav(`/projects/${project.id}`); } catch (er) { toast(typeof er === "string" ? er : er.message, "error"); } finally { setBusy(false); } };
  return <form className="add-form" onSubmit={go}><label className="sr" htmlFor="pid">Жоба</label><select id="pid" value={pid} onChange={(e) => setPid(e.target.value)}>{items.map((p) => <option key={p.id} value={p.id}>{p.title} ({(p.figureIds || []).length})</option>)}</select><button type="submit" className="btn primary" disabled={busy}>{busy ? "Есептеліп жатыр…" : "Жобаға қосу"}</button></form>;
}

export default function FigureDetailsPage() {
  const { figureId } = useParams(), { data: f, loading, error, reload, saved } = useFigure(figureId), wiki = useWiki(f), con = useContemporaries(figureId), fav = useFavorites();
  if (error) return error.status === 404 ? <div className="state"><strong>Мұндай тұлға жоқ</strong><p>«{figureId}» нөмірлі жазба табылмады.</p><Link className="btn" to="/figures">Тізімге оралу</Link></div> : <ErrorState error={error} onRetry={reload} />;
  if (loading || !f) return <Spinner />;
  const s = lifespan(f);
  return (
    <article className="details" style={{ "--c": eraColor(f.era) }}>
      <Link to=".." relative="path" className="back">← Барлық тұлғалар</Link>
      <Saved at={saved} />
      <div className="details-head">
        <Portrait figure={f} size="lg" />
        <div className="details-main">
          <span className="era-chip light">{f.era} · {f.category}</span>
          <h1>{f.name}</h1><p className="lead">{yearsLabel(f)}{!f.datesExact && " · жылдары шамамен"}</p>
          {s && <div className="life-scale" aria-label="2 500 жылдық уақыт осіндегі орны"><span className="life-mark" style={{ left: `${pos(s.from)}%`, width: `${Math.max(0.8, pos(s.to) - pos(s.from))}%` }} /><span className="life-label" style={{ left: 0 }}>б.з.д. 650</span><span className="life-label" style={{ right: 0 }}>2030</span></div>}
        </div>
      </div>
      <div className="card facts-card">
          <dl className="facts">
            <div><dt>Туған жылы</dt><dd>{yearLabel(f.birthYear)}</dd></div><div><dt>Қайтыс болған жылы</dt><dd>{yearLabel(f.deathYear)}</dd></div>
            <div><dt>Жасы</dt><dd>{age(f) ?? "белгісіз"}</dd></div><div><dt>Дәуір</dt><dd>{f.era}</dd></div>
            <div><dt>Санат</dt><dd>{f.category}</dd></div><div><dt>Ғасыр</dt><dd>{s ? centuryLabel(f.birthCentury) : "—"}</dd></div>
            <div><dt>Жылдардың дәлдігі</dt><dd>{f.datesExact ? "Екеуі де белгілі" : "Шамамен"}</dd></div><div><dt>Замандастары</dt><dd>{con.data ? `${con.data.length}${con.data.length === 8 ? "+" : ""}` : "…"}</dd></div>
          </dl>
          <div className="actions"><button type="button" className={`btn ${fav.isFavorite(f.id) ? "gold" : ""}`} aria-pressed={fav.isFavorite(f.id)} onClick={() => fav.toggle(f)}>{fav.isFavorite(f.id) ? "★ Таңдаулыда" : "☆ Таңдаулыға"}</button><AddToProject figure={f} /></div>
      </div>
      <section className="card"><h2>Сипаттама</h2><p>{f.description}</p>{wiki.data?.summary && <><h3>Уикипедиядан</h3><p className="muted">{wiki.data.summary}</p></>}{wiki.data?.url && <a href={wiki.data.url} target="_blank" rel="noreferrer">Уикипедияда ашу ↗</a>}{wiki.error && <p className="muted">Уикипедия қолжетімсіз (интернет жоқ болуы мүмкін).</p>}</section>
      <section className="card"><h2>Замандастары</h2><p className="muted">Өмірі осы тұлғамен қабысқан адамдар (API есептейді).</p>
        {con.error ? <ErrorState error={con.error} onRetry={con.reload} /> : !con.data ? <Spinner /> : !con.data.length ? <p>Каталогта замандасы жоқ.</p> : <ul className="contemps">{con.data.map((c) => <li key={c.figure.id}><Link to={`/figures/${c.figure.id}`}>{c.figure.name}</Link><span className="muted">{c.years} жыл бірге{c.approx ? " (шамамен)" : ""}</span></li>)}</ul>}
      </section>
    </article>
  );
}
