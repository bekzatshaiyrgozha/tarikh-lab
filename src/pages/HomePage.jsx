import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useMeta } from "../hooks/useFigures";
export default function HomePage() {
  const { user } = useAuth(), meta = useMeta();
  return (
    <>
      <section className="hero">
        <p className="eyebrow">Қазақ тарихын зерттеуге арналған зертхана</p>
        <h1>Абай мен Шоқан кездесе алды ма?</h1>
        <p>{meta.data?.total ?? 140} тарихи тұлғаны зерттеу жобаңызға қосыңыз. Тарих зертханасы кімнің кіммен бір уақытта өмір сүргенін есептеп, уақыт сызығын, «кездесуі мүмкін» жұптарды және дереккөздер тізімін дайындайды.</p>
        <div className="actions"><Link to="/figures" className="btn primary big">Тұлғаларды қарау</Link>{user ? <Link to="/projects" className="btn big light">Жобаларым</Link> : <Link to="/signup" className="btn big light">Тіркелу</Link>}</div>
      </section>
      <section className="steps">{[["1", "Тұлғаны тап", "Іздеу, 6 сүзгі және сұрыптау арқылы."], ["2", "Жобаға қос", "Эссе, баяндама немесе сабақ үшін."], ["3", "Нәтижені көр", "Уақыт сызығы, кездесу мүмкіндігі, дереккөздер."]].map(([n, t, d]) => <div className="card step" key={n}><span className="step-n">{n}</span><strong>{t}</strong><p className="muted">{d}</p></div>)}</section>
      {meta.data && <section className="card"><h2>Дәуірлер</h2><div className="era-links">{meta.data.byEra.map((e) => <Link key={e.key} to={`/figures?era=${encodeURIComponent(e.key)}`} className="chip big">{e.key} <b>{e.count}</b></Link>)}</div></section>}
    </>
  );
}
