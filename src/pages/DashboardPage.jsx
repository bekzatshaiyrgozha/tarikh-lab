import { useMemo } from "react";
import { Link, useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { useMeta } from "../hooks/useFigures";
import { useProjects } from "../hooks/useResearchLab";
import { useFavorites } from "../hooks/useFavorites";
import { useAuth } from "../context/AuthContext";
import { useAsync } from "../hooks/useAsync";
import { getFiguresByIds } from "../api/figuresApi";
import { selectProjectStats } from "../store/projectsSlice";
import { eraColor } from "../lib/eras";
import { useI18n } from "../i18n/I18n";
import Donut from "../components/Donut";
import { Bars, ErrorState, PageHead, Spinner, Stat } from "../components/ui";

const CAT_COLORS = ["#2f8a6f", "#3b6ea8", "#c08a2b", "#c0465a", "#7a5aa6", "#9a5b3a", "#1f8fa3"];
const STATUS_COLORS = { planning: "#8b95a1", "in-progress": "#c08a2b", done: "#2f8a6f" };

export default function DashboardPage() {
  const { user } = useAuth(), { t } = useI18n(), nav = useNavigate(), meta = useMeta(), { status, error, reload } = useProjects(), stats = useSelector(selectProjectStats), fav = useFavorites();
  const mine = useAsync(stats.figureIds.length ? `ids/${[...stats.figureIds].sort().join(",")}` : null, () => getFiguresByIds(stats.figureIds), { enabled: stats.figureIds.length > 0 });
  const myCats = useMemo(() => { const m = {}; (mine.data || []).forEach((f) => { m[f.category] = (m[f.category] || 0) + 1; }); return Object.entries(m).map(([key, count]) => ({ key, label: t(key), count, color: CAT_COLORS[(meta.data?.categories || []).indexOf(key) % 7] })).sort((a, b) => b.count - a.count); }, [mine.data, meta.data, t]);
  if (status === "failed") return <ErrorState error={error} onRetry={reload} />;
  if (status !== "succeeded" || !meta.data) return <Spinner />;
  const go = (q) => nav(`/figures?${q}`), eras = meta.data.byEra.map((e) => ({ ...e, label: t(e.key), color: eraColor(e.key) }));
  return (
    <>
      <PageHead kicker={t("Талдау")} title={t("Сәлем, {name}!", { name: user.name })} sub={t("Зерттеулеріңіздің қорытындысы.")}><Link className="btn gold" to="/projects?new=1">+ {t("Жаңа жоба")}</Link></PageHead>
      <div className="stats">
        <Stat tone="t-ink" icon="⧉" label={t("Жобалар")} value={stats.projects} to="/projects" />
        <Stat tone="t-blue" icon="👥" label={t("Зерттелген тұлғалар")} value={stats.figures} sub={t("каталогтың {p}%", { p: Math.round((stats.figures / meta.data.total) * 100) })} />
        <Stat tone="t-gold" icon="↔" label={t("Табылған кездесулер")} value={stats.pairs} />
        <Stat tone="t-violet" icon="⧗" label={t("Ең кең уақыт аралығы")} value={t("{n} жыл", { n: stats.widest })} />
        <Stat tone="t-red" icon="★" label={t("Таңдаулылар")} value={fav.items.length} to="/profile" />
      </div>
      <div className="two">
        <section className="card"><div className="section-head"><div><p className="kicker">{t("Каталог")}</p><h2>{t("Дәуірлер бойынша")}</h2></div></div><p className="muted small">{t("Дөңгелекті немесе атауды басыңыз — сол дәуірдің тұлғалары ашылады.")}</p><Donut rows={eras} total={meta.data.total} totalLabel={t("тұлға")} onPick={(k) => go(`era=${encodeURIComponent(k)}`)} /></section>
        <section className="card"><div className="section-head"><div><p className="kicker">{t("Менің зерттеуім")}</p><h2>{t("Тұлғаларым: санаттар бойынша")}</h2></div></div>{!stats.figures ? <p className="muted">{t("Жобаларға тұлға қосқанда бұл жерде бөлініс шығады.")}</p> : mine.loading && !mine.data ? <Spinner /> : <Bars rows={myCats} total={stats.figures} onPick={(k) => go(`category=${encodeURIComponent(k)}`)} />}</section>
        <section className="card"><div className="section-head"><div><p className="kicker">{t("Жобалар")}</p><h2>{t("Күйі бойынша")}</h2></div></div><Bars rows={stats.byStatus.map((r) => ({ ...r, label: t(r.label), color: STATUS_COLORS[r.key] }))} total={stats.projects} onPick={(k) => nav(`/projects?status=${k}`)} /></section>
        <section className="card"><div className="section-head"><div><p className="kicker">{t("Каталог")}</p><h2>{t("Санаттар бойынша")}</h2></div></div><Bars rows={meta.data.byCategory.map((r, i) => ({ ...r, label: t(r.key), color: CAT_COLORS[i % 7] }))} total={meta.data.total} onPick={(k) => go(`category=${encodeURIComponent(k)}`)} /></section>
      </div>
    </>
  );
}
