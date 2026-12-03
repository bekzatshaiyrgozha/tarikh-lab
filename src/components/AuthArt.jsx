import { Face, useFiguresByIds } from "./Faces";
import { useI18n } from "../i18n/I18n";
const IDS = [55, 53, 8, 26, 94, 122, 77, 47, 68];
/** The left side of the login and signup pages: faces of the catalogue. */
export default function AuthArt() {
  const { data } = useFiguresByIds(IDS), { t } = useI18n();
  return (
    <aside className="auth-art" aria-hidden="true">
      <div className="auth-faces">{(data || []).map((f) => <Face key={f.id} figure={f} size="face-lg" />)}</div>
      <p className="kicker light">{t("Тарих зертханасы")}</p>
      <h2>{t("140 тұлға. 2 500 жыл. Бір сұрақ:")} <em>{t("кім кіммен кездесе алды?")}</em></h2>
    </aside>
  );
}
