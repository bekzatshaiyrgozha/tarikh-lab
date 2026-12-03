import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useMeta, useTimeline } from "../hooks/useFigures";
import { eraColor } from "../lib/eras";
import { overlap, yearLabel } from "../lib/lifespan";
import TimeRiver from "../components/TimeRiver";
import { Face, FaceStrip, useFiguresByIds } from "../components/Faces";
import { Spinner } from "../components/ui";
import { useI18n } from "../i18n/I18n";

const ABAI = 55, SHOKAN = 53, FAMOUS = [8, 19, 27, 26, 47, 68, 53, 55, 76, 77, 78, 94, 122];

function MeetCard() {
  const { t, name } = useI18n();
  const { data } = useFiguresByIds([ABAI, SHOKAN]); const a = data?.find((f) => f.id === ABAI), b = data?.find((f) => f.id === SHOKAN);
  if (!a || !b) return <div className="meet skeleton" />;
  const o = overlap(a, b), from = 1830, span = 80, x = (y) => `${((y - from) / span) * 100}%`;
  return (
    <Link to="/figures/55" className="meet" aria-label={t("{a} мен {b}: {n} жыл бірге", { a: name(a.name), b: name(b.name), n: o.years })}>
      <div className="meet-faces"><Face figure={a} size="face-xl" /><span className="meet-plus">↔</span><Face figure={b} size="face-xl" /></div>
      <div className="meet-names"><span>{name(a.name)}<small>{a.birthYear}–{a.deathYear}</small></span><span>{name(b.name)}<small>{b.birthYear}–{b.deathYear}</small></span></div>
      <div className="meet-axis">
        <i className="m-a" style={{ left: x(a.birthYear), width: `calc(${x(a.deathYear)} - ${x(a.birthYear)})` }} />
        <i className="m-b" style={{ left: x(b.birthYear), width: `calc(${x(b.deathYear)} - ${x(b.birthYear)})` }} />
        <b className="m-o" style={{ left: x(o.from), width: `calc(${x(o.to)} - ${x(o.from)})` }} />
      </div>
      <p className="meet-result"><strong>{t("{n} жыл", { n: o.years })}</strong> {t("бір заманда")} · {yearLabel(o.from)}–{yearLabel(o.to)}</p>
    </Link>
  );
}

export default function HomePage() {
  const { user } = useAuth(), meta = useMeta(), line = useTimeline(), { t } = useI18n();
  return (
    <>
      <section className="hero-dark">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">{t("Қазақ тарихының зертханасы · 2 500 жыл · {n} тұлға", { n: meta.data?.total ?? 140 })}</p>
            <h1>{t("Абай мен Шоқан")} <em>{t("кездесе алды ма?")}</em></h1>
            <p className="hero-sub">{t("Тұлғаларды зерттеу жобаңызға жинаңыз. Зертхана кімнің кіммен бір уақытта өмір сүргенін есептеп, уақыт сызығын, «кездесуі мүмкін» жұптарды және дереккөздер тізімін дайындайды.")}</p>
            <div className="actions"><Link to="/figures" className="btn gold big">{t("Тұлғаларды қарау")}</Link>{user ? <Link to="/projects" className="btn big glass">{t("Жобаларым")}</Link> : <Link to="/signup" className="btn big glass">{t("Тегін тіркелу")}</Link>}</div>
          </div>
          <MeetCard />
        </div>
        <div className="hero-river">
          <div className="hero-river-head"><span className="kicker light">{t("Уақыт өзені")}</span><span>{t("Әр сызық — бір өмір. Тінтуірді апарыңыз, басыңыз.")}</span></div>
          {line.data ? <TimeRiver items={line.data} highlight={[ABAI, SHOKAN]} dark /> : line.error ? <p>{t("Уақыт өзені жүктелмеді.")}</p> : <Spinner />}
        </div>
      </section>

      <section className="block">
        <div className="section-head"><div><p className="kicker">{t("Танымал тұлғалар")}</p><h2>{t("Кімнен бастаймыз?")}</h2></div><Link to="/figures" className="btn">{t("Барлығы →")}</Link></div>
        <FaceStrip ids={FAMOUS} title={t("Танымал тұлғалар")} />
      </section>

      <section className="how">
        {[["⌕", "Тұлғаны тап", "Іздеу, 6 сүзгі және сұрыптау. Бәрі сілтемеде сақталады: досыңа жіберсең, дәл сол тізім ашылады.", "#3b6ea8"], ["⧉", "Жобаға қос", "Эссе, баяндама немесе сабақ жоспары. Бір жобада 15 тұлғаға дейін.", "#c08a2b"], ["⧗", "Нәтижені көр", "Уақыт сызығы, «кездесуі мүмкін» жұптар, дайын дереккөздер тізімі.", "#c0465a"]].map(([i, ti, d, c], n) => <div className="how-card" key={ti} style={{ "--c": c }}><span className="how-i" aria-hidden="true">{i}</span><span className="how-n">0{n + 1}</span><strong>{t(ti)}</strong><p>{t(d)}</p></div>)}
      </section>

      {meta.data && <section className="block"><div className="section-head"><div><p className="kicker">{t("Дәуірлер")}</p><h2>{t("Алты дәуір, бір тарих")}</h2></div></div><div className="eras-grid">{meta.data.byEra.map((e) => <Link key={e.key} to={`/figures?era=${encodeURIComponent(e.key)}`} className="era-tile" style={{ "--c": eraColor(e.key) }}><span className="era-n">{e.count}</span><span className="era-name">{t(e.key)}</span><span className="era-go">{t("тұлға →")}</span></Link>)}</div></section>}
    </>
  );
}
