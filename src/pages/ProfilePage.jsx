import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useFavorites } from "../hooks/useFavorites";
import { useProjects } from "../hooks/useResearchLab";
import { useAsync } from "../hooks/useAsync";
import { listActivity } from "../services/personalService";
import { date, dateTime as when } from "../lib/format";
import { eraColor } from "../lib/eras";
import { useI18n } from "../i18n/I18n";
import { Face } from "../components/Faces";
import { Empty, ErrorState, PageHead, Spinner, Stat } from "../components/ui";

export default function ProfilePage() {
  const { user } = useAuth(), { t, name } = useI18n(), fav = useFavorites(), { items } = useProjects(), act = useAsync(`activity/${user.uid}/${items.length}/${fav.items.length}`, () => listActivity(12));
  return (
    <>
      <PageHead kicker={t("Профиль")} title={user.name} sub={user.email} />
      <section className="card profile"><span className="avatar big" aria-hidden="true">{user.name[0]?.toUpperCase()}</span><dl className="facts"><div><dt>{t("Аты")}</dt><dd>{user.name}</dd></div><div><dt>Email</dt><dd>{user.email}</dd></div><div><dt>{t("Тіркелген")}</dt><dd>{user.createdAt ? date(user.createdAt) : "—"}</dd></div></dl></section>
      <div className="stats three"><Stat tone="t-ink" icon="⧉" label={t("Жобалар")} value={items.length} to="/projects" /><Stat tone="t-red" icon="★" label={t("Таңдаулылар")} value={fav.items.length} /><Stat tone="t-blue" icon="👥" label={t("Жобалардағы тұлғалар")} value={new Set(items.flatMap((p) => p.figureIds || [])).size} to="/dashboard" /></div>
      <div className="two">
        <section className="card"><h2>{t("Таңдаулы тұлғалар")}</h2>{!fav.items.length ? <Empty title={t("Таңдаулы жоқ")}><Link to="/figures">{t("Тұлғалар")}</Link> {t("бетінде ☆ белгісін басыңыз.")}</Empty> : <ul className="members">{fav.items.map((f) => <li key={f.id} style={{ "--c": eraColor(f.era) }}><Face figure={f} /><Link to={`/figures/${f.id}`}>{name(f.name)}</Link><span className="muted small">{t(f.era)}</span><button type="button" className="icon-btn" aria-label={t("{name}: таңдаулыдан алу", { name: name(f.name) })} onClick={() => fav.toggle(f)}>✕</button></li>)}</ul>}</section>
        <section className="card"><h2>{t("Соңғы әрекеттер")}</h2>{act.error ? <ErrorState error={act.error} onRetry={act.reload} /> : !act.data ? <Spinner /> : !act.data.length ? <p className="muted">{t("Әзірге жоқ.")}</p> : <ul className="activity">{act.data.map((a) => { const text = a.key ? t(a.key, { ...a.vars, name: a.vars?.name && name(a.vars.name) }) : a.text; return <li key={a.id}>{a.link ? <Link to={a.link}>{text}</Link> : text}<span className="muted">{when(a.at)}</span></li>; })}</ul>}</section>
      </div>
    </>
  );
}
