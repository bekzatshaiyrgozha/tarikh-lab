import { Link, useLocation } from "react-router";
import { useI18n } from "../i18n/I18n";
export default function NotFoundPage() {
  const { pathname } = useLocation(), { t } = useI18n();
  return <section className="notfound"><span className="big-404">404</span><strong>{t("Бұл бет тарихта жоқ")}</strong><p>{t("{path} мекенжайы табылмады.", { path: pathname })}</p><div className="actions"><Link className="btn gold" to="/">{t("Басты бет")}</Link><Link className="btn glass" to="/figures">{t("Тұлғалар")}</Link></div></section>;
}
