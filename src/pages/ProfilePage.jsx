import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useFavorites } from "../hooks/useFavorites";
import { useProjects } from "../hooks/useResearchLab";
import { useAsync } from "../hooks/useAsync";
import { listActivity } from "../services/personalService";
import { Empty, ErrorState, PageHead, Spinner, Stat } from "../components/ui";
const when = (t) => new Date(t).toLocaleString("kk-KZ", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
export default function ProfilePage() {
  const { user } = useAuth(), fav = useFavorites(), { items } = useProjects(), act = useAsync(`activity/${user.uid}/${items.length}/${fav.items.length}`, () => listActivity(12));
  return (
    <>
      <PageHead title="Профиль" sub="Аккаунт пен жеке белсенділік." />
      <section className="card profile"><span className="avatar big" aria-hidden="true">{user.name[0]?.toUpperCase()}</span><dl className="facts"><div><dt>Аты</dt><dd>{user.name}</dd></div><div><dt>Email</dt><dd>{user.email}</dd></div><div><dt>Тіркелген</dt><dd>{user.createdAt ? new Date(user.createdAt).toLocaleDateString("kk-KZ") : "—"}</dd></div></dl></section>
      <div className="stats three"><Stat label="Жобалар" value={items.length} to="/projects" /><Stat label="Таңдаулылар" value={fav.items.length} /><Stat label="Жобалардағы тұлғалар" value={new Set(items.flatMap((p) => p.figureIds || [])).size} to="/dashboard" /></div>
      <div className="two">
        <section className="card"><h2>Таңдаулы тұлғалар</h2>{!fav.items.length ? <Empty title="Таңдаулы жоқ"><Link to="/figures">Тұлғалар</Link> бетінде ☆ белгісін басыңыз.</Empty> : <ul className="members">{fav.items.map((f) => <li key={f.id}><Link to={`/figures/${f.id}`}>{f.name}</Link><span className="muted">{f.era}</span><button type="button" className="icon-btn" aria-label={`${f.name}: таңдаулыдан алу`} onClick={() => fav.toggle(f)}>✕</button></li>)}</ul>}</section>
        <section className="card"><h2>Соңғы әрекеттер</h2>{act.error ? <ErrorState error={act.error} onRetry={act.reload} /> : !act.data ? <Spinner /> : !act.data.length ? <p className="muted">Әзірге жоқ.</p> : <ul className="activity">{act.data.map((a) => <li key={a.id}>{a.link ? <Link to={a.link}>{a.text}</Link> : a.text}<span className="muted">{when(a.at)}</span></li>)}</ul>}</section>
      </div>
    </>
  );
}
