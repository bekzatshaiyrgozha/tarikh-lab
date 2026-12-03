import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useContemporaries, useFigure, useWiki } from "../hooks/useFigures";
import { useFavorites } from "../hooks/useFavorites";
import { useProjects } from "../hooks/useResearchLab";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import { age, centuryLabel, lifespan, yearLabel, yearsLabel } from "../lib/lifespan";
import { eraColor } from "../lib/eras";
import { message } from "../lib/message";
import { useI18n } from "../i18n/I18n";
import Portrait from "../components/Portrait";
import { Face } from "../components/Faces";
import { pos } from "../components/TimeRiver";
import { ErrorState, Saved, Spinner } from "../components/ui";

function AddToProject({ figure }) {
  const { user } = useAuth(), { t } = useI18n();
  if (!user) return <p className="muted">{t("Жобаға қосу үшін")} <Link to={`/login?next=/figures/${figure.id}`}>{t("кіріңіз")}</Link>.</p>;
  return <AddForm figure={figure} />;
}
function AddForm({ figure }) {
  const { items, status, addTo } = useProjects(), [pid, setPid] = useState(""), [busy, setBusy] = useState(false), toast = useToast(), nav = useNavigate(), { t, name } = useI18n();
  if (status === "loading" || status === "idle") return <p className="muted">{t("Жобалар жүктеліп жатыр…")}</p>;
  if (!items.length) return <p className="muted">{t("Әлі жоба жоқ.")} <Link to="/projects?new=1">{t("Жоба ашыңыз")}</Link>.</p>;
  const go = async (e) => { e.preventDefault(); const project = items.find((p) => p.id === (pid || items[0].id)); setBusy(true); try { const r = await addTo(project, figure); toast(t("«{name}» қосылды: {n} кездесу мүмкіндігі табылды.", { name: name(figure.name), n: r.analysis.pairs.length })); nav(`/projects/${project.id}`); } catch (er) { toast(message(er, t), "error"); } finally { setBusy(false); } };
  return <form className="add-form" onSubmit={go}><label className="sr" htmlFor="pid">{t("Жоба")}</label><select id="pid" value={pid} onChange={(e) => setPid(e.target.value)}>{items.map((p) => <option key={p.id} value={p.id}>{p.title} ({(p.figureIds || []).length})</option>)}</select><button type="submit" className="btn gold" disabled={busy}>{busy ? t("Есептеліп жатыр…") : t("Жобаға қосу")}</button></form>;
}

export default function FigureDetailsPage() {
  const { figureId } = useParams(), { data: f, loading, error, reload, saved } = useFigure(figureId), wiki = useWiki(f), con = useContemporaries(figureId), fav = useFavorites(), { t, name, lang } = useI18n();
  if (error) return error.status === 404 ? <div className="state"><strong>{t("Мұндай тұлға жоқ")}</strong><p>{t("«{id}» нөмірлі жазба табылмады.", { id: figureId })}</p><Link className="btn" to="/figures">{t("Тізімге оралу")}</Link></div> : <ErrorState error={error} onRetry={reload} />;
  if (loading || !f) return <Spinner />;
  const s = lifespan(f), photo = wiki.data?.photo, isFav = fav.isFavorite(f.id);
  return (
    <article className="details" style={{ "--c": eraColor(f.era) }}>
      <Link to=".." relative="path" className="back">← {t("Барлық тұлғалар")}</Link>
      <Saved at={saved} />
      <div className="details-head">
        {photo && <span className="backdrop" style={{ backgroundImage: `url("${photo}")` }} aria-hidden="true" />}
        <Portrait figure={f} size="lg" />
        <div className="details-main">
          <span className="era-chip light">{t(f.era)} · {t(f.category)}</span>
          <h1>{name(f.name)}</h1><p className="lead">{t(yearsLabel(f))}{!f.datesExact && ` · ${t("жылдары шамамен")}`}</p>
          {s && <div className="life-scale" aria-label={t("2 500 жылдық уақыт осіндегі орны")}><span className="life-mark" style={{ left: `${pos(s.from)}%`, width: `${Math.max(0.8, pos(s.to) - pos(s.from))}%` }} /><span className="life-label" style={{ left: 0 }}>{t("б.з.д. 650")}</span><span className="life-label" style={{ right: 0 }}>2030</span></div>}
          <div className="actions"><button type="button" className={`btn ${isFav ? "gold" : "glass"}`} aria-pressed={isFav} onClick={() => fav.toggle(f)}>{isFav ? `★ ${t("Таңдаулыда")}` : `☆ ${t("Таңдаулыға")}`}</button></div>
        </div>
      </div>
      <div className="details-grid">
        <section className="card facts-card">
          <h2>{t("Негізгі мәліметтер")}</h2>
          <dl className="facts">
            <div><dt>{t("Туған жылы")}</dt><dd>{t(yearLabel(f.birthYear))}</dd></div><div><dt>{t("Қайтыс болған жылы")}</dt><dd>{t(yearLabel(f.deathYear))}</dd></div>
            <div><dt>{t("Жасы")}</dt><dd>{age(f) ?? t("белгісіз")}</dd></div><div><dt>{t("Дәуір")}</dt><dd>{t(f.era)}</dd></div>
            <div><dt>{t("Санат")}</dt><dd>{t(f.category)}</dd></div><div><dt>{t("Ғасыр")}</dt><dd>{s ? t(centuryLabel(f.birthCentury)) : "—"}</dd></div>
            <div><dt>{t("Жылдардың дәлдігі")}</dt><dd>{f.datesExact ? t("Екеуі де белгілі") : t("Шамамен")}</dd></div><div><dt>{t("Замандастары")}</dt><dd>{con.data ? `${con.data.length}${con.data.length === 8 ? "+" : ""}` : "…"}</dd></div>
          </dl>
          <div className="add-box"><strong>{t("Зерттеу жобасына қосу")}</strong><AddToProject figure={f} /></div>
        </section>
        <section className="card about-card"><h2>{t("Сипаттама")}</h2>{lang !== "kk" && <p className="note">{t("Сипаттамалар қазақ тілінде.")}</p>}<p className="desc">{f.description}</p>{wiki.data?.summary && <><h3>{t("Уикипедиядан")}</h3><p className="muted">{wiki.data.summary}</p></>}{wiki.data?.url && <a className="wiki-link" href={wiki.data.url} target="_blank" rel="noreferrer">{t("Уикипедияда ашу")} ↗</a>}{wiki.error && <p className="muted">{t("Уикипедия қолжетімсіз (интернет жоқ болуы мүмкін).")}</p>}</section>
      </div>
      <section className="card"><div className="section-head"><div><p className="kicker">{t("Замандастары")}</p><h2>{t("Бір заманда өмір сүргендер")}</h2></div></div>
        {con.error ? <ErrorState error={con.error} onRetry={con.reload} /> : !con.data ? <Spinner /> : !con.data.length ? <p>{t("Каталогта замандасы жоқ.")}</p> : (
          <ul className="contemps">{con.data.map((c) => <li key={c.figure.id} style={{ "--c": eraColor(c.figure.era) }}><Link to={`/figures/${c.figure.id}`}><Face figure={c.figure} /><span className="c-text"><b>{name(c.figure.name)}</b><span className="muted">{t("{n} жыл бірге", { n: c.years })}{c.approx ? ` · ${t("шамамен")}` : ""}</span></span><span className="c-bar"><i style={{ width: `${Math.min(100, (c.years / 60) * 100)}%` }} /></span></Link></li>)}</ul>
        )}
      </section>
    </article>
  );
}
