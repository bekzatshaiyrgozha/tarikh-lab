import { Link, useLocation } from "react-router";
export default function NotFoundPage() {
  const { pathname } = useLocation();
  return <section className="state notfound"><span className="big-404">404</span><strong>Бұл бет тарихта жоқ</strong><p><code>{pathname}</code> мекенжайы табылмады.</p><div className="actions"><Link className="btn primary" to="/">Басты бет</Link><Link className="btn" to="/figures">Тұлғалар</Link></div></section>;
}
