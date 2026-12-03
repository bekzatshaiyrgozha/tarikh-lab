import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useMeta, useTimeline } from "../hooks/useFigures";
import { eraColor } from "../lib/eras";
import TimeRiver from "../components/TimeRiver";
import { Spinner } from "../components/ui";

const ABAI = 55, SHOKAN = 53;
export default function HomePage() {
  const { user } = useAuth(), meta = useMeta(), line = useTimeline();
  return (
    <>
      <section className="hero ornament">
        <div className="hero-copy">
          <p className="eyebrow">Тарих зертханасы · 2 500 жыл · {meta.data?.total ?? 140} тұлға</p>
          <h1>Абай мен Шоқан <em>кездесе алды ма?</em></h1>
          <p>Тұлғаларды зерттеу жобаңызға жинаңыз. Зертхана кімнің кіммен бір уақытта өмір сүргенін есептеп, уақыт сызығын, «кездесуі мүмкін» жұптарды және дереккөздер тізімін дайындайды.</p>
          <div className="actions"><Link to="/figures" className="btn primary big">Тұлғаларды қарау</Link>{user ? <Link to="/projects" className="btn big light">Жобаларым</Link> : <Link to="/signup" className="btn big light">Тегін тіркелу</Link>}</div>
        </div>
        <div className="hero-card" aria-hidden="true">
          <div className="duo"><span>Абай</span><b>1845–1904</b></div>
          <div className="duo-bars"><i style={{ left: "19%", width: "74%" }} /><i className="g" style={{ left: "6%", width: "38%" }} /><b className="overlap" style={{ left: "19%", width: "25%" }} /></div>
          <div className="duo"><span>Шоқан</span><b>1835–1865</b></div>
          <p><strong>20 жыл</strong> бір заманда өмір сүрген · 1845–1865</p>
        </div>
      </section>
      <section className="card river-card">
        <div className="section-head"><div><p className="kicker">Уақыт өзені</p><h2>Каталогтағы әр тұлға — бір сызық</h2></div><Link to="/figures" className="btn">Барлығы →</Link></div>
        {line.data ? <TimeRiver items={line.data} highlight={[ABAI, SHOKAN]} /> : line.error ? <p className="muted">Уақыт өзені жүктелмеді.</p> : <Spinner />}
      </section>
      <section className="steps">{[["1", "Тұлғаны тап", "Іздеу, 6 сүзгі, сұрыптау — бәрі сілтемеде сақталады."], ["2", "Жобаға қос", "Эссе, баяндама немесе сабақ жоспары үшін."], ["3", "Нәтижені көр", "Уақыт сызығы, кездесу мүмкіндігі, дайын дереккөздер."]].map(([n, t, d]) => <div className="card step" key={n}><span className="step-n">{n}</span><strong>{t}</strong><p className="muted">{d}</p></div>)}</section>
      {meta.data && <section className="eras-grid">{meta.data.byEra.map((e) => <Link key={e.key} to={`/figures?era=${encodeURIComponent(e.key)}`} className="era-tile" style={{ "--c": eraColor(e.key) }}><span className="era-n">{e.count}</span><span className="era-name">{e.key}</span><span className="era-go">тұлға →</span></Link>)}</section>}
    </>
  );
}
