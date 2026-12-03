import { useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { useMeta } from "../hooks/useFigures";
import { useProjects } from "../hooks/useResearchLab";
import { useFavorites } from "../hooks/useFavorites";
import { useAuth } from "../context/AuthContext";
import { useAsync } from "../hooks/useAsync";
import { getFiguresByIds } from "../api/figuresApi";
import { selectProjectStats } from "../store/projectsSlice";
import { Bars, ErrorState, PageHead, Spinner, Stat } from "../components/ui";

export default function DashboardPage() {
  const { user } = useAuth(), nav = useNavigate(), meta = useMeta(), { status, error, reload } = useProjects(), stats = useSelector(selectProjectStats), fav = useFavorites();
  const mine = useAsync(stats.figureIds.length ? `ids/${[...stats.figureIds].sort().join(",")}` : null, () => getFiguresByIds(stats.figureIds), { enabled: stats.figureIds.length > 0 });
  const myCats = useMemo(() => { const m = {}; (mine.data || []).forEach((f) => { m[f.category] = (m[f.category] || 0) + 1; }); return Object.entries(m).map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count); }, [mine.data]);
  useEffect(() => { document.title = "Dashboard · Тарих зертханасы"; }, []);
  if (status === "failed") return <ErrorState error={error} onRetry={reload} />;
  if (status !== "succeeded" || !meta.data) return <Spinner />;
  const go = (q) => nav(`/figures?${q}`);
  return (
    <>
      <PageHead title={`Сәлем, ${user.name}!`} sub="Зерттеулеріңіздің қорытындысы."><Link className="btn primary" to="/projects?new=1">+ Жаңа жоба</Link></PageHead>
      <div className="stats"><Stat accent label="Жобалар" value={stats.projects} to="/projects" /><Stat label="Зерттелген тұлғалар" value={stats.figures} sub={`каталогтың ${Math.round((stats.figures / meta.data.total) * 100)}%`} /><Stat label="Табылған кездесулер" value={stats.pairs} /><Stat label="Ең кең уақыт аралығы" value={`${stats.widest} жыл`} /><Stat label="Таңдаулылар" value={fav.items.length} to="/profile" /></div>
      <div className="two">
        <section className="card"><h2>Каталог: дәуірлер бойынша</h2><p className="muted">Басыңыз — сол дәуірдің тұлғалары ашылады.</p><Bars rows={meta.data.byEra} total={meta.data.total} onPick={(k) => go(`era=${encodeURIComponent(k)}`)} /></section>
        <section className="card"><h2>Менің тұлғаларым: санаттар бойынша</h2>{!stats.figures ? <p className="muted">Жобаларға тұлға қосқанда бұл жерде бөлініс шығады.</p> : mine.loading ? <Spinner /> : <Bars rows={myCats} total={stats.figures} onPick={(k) => go(`category=${encodeURIComponent(k)}`)} />}</section>
        <section className="card"><h2>Жобалар: күйі бойынша</h2><Bars rows={stats.byStatus} total={stats.projects} onPick={(k) => nav(`/projects?status=${k}`)} /></section>
        <section className="card"><h2>Каталог: санаттар бойынша</h2><Bars rows={meta.data.byCategory} total={meta.data.total} onPick={(k) => go(`category=${encodeURIComponent(k)}`)} /></section>
      </div>
    </>
  );
}
