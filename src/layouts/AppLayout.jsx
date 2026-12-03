import { Suspense, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useOnline } from "../hooks/useOnline";
import { useToast } from "../components/Toast";
import { Spinner } from "../components/ui";
import { reportPage, usePwa } from "../pwa/register";
import { LANGS, useI18n } from "../i18n/I18n";

const LINKS = [["/figures", "Тұлғалар"], ["/projects", "Жобаларым", true], ["/dashboard", "Талдау", true], ["/about", "Жоба туралы"]];
export function LangSwitch() {
  const { lang, setLang, t } = useI18n();
  return <div className="langs" role="group" aria-label={t("Тіл")}>{Object.entries(LANGS).map(([k, v]) => <button key={k} type="button" lang={k} aria-pressed={k === lang} onClick={() => setLang(k)}>{v}</button>)}</div>;
}
export default function AppLayout() {
  const { user, logout } = useAuth(), online = useOnline(), toast = useToast(), nav = useNavigate(), loc = useLocation(), [open, setOpen] = useState(false), pwa = usePwa(), { t } = useI18n();
  useEffect(() => { setOpen(false); reportPage(location.href); }, [loc.pathname, loc.search]);
  const out = async () => { await logout(); toast(t("Шықтыңыз. Келесі жолы деректеріңіз осында болады.")); nav("/"); };
  return (
    <div className="app">
      <a className="skip" href="#main">{t("Мазмұнға өту")}</a>
      <header className="topbar">
        <div className="topbar-in">
          <Link to="/" className="brand"><span className="logo" aria-hidden="true">⧗</span><span className="wordmark">{t("Тарих")} <b>{t("зертханасы")}</b></span></Link>
          <span className={`net ${online ? "on" : "off"}`} role="status" title={online ? t("Интернет бар") : t("Интернет жоқ")}>{online ? "Online" : "Offline"}</span>
          <button type="button" className="burger" aria-expanded={open} aria-controls="nav" aria-label={t("Мәзір")} onClick={() => setOpen((o) => !o)}><span /><span /><span /></button>
          <nav id="nav" className={`nav ${open ? "open" : ""}`} aria-label={t("Негізгі")}>
            {LINKS.map(([to, label, priv]) => <NavLink key={to} to={to} className="nav-link">{t(label)}{priv && !user ? <span className="lock" aria-label={t("кіру керек")}>🔒</span> : null}</NavLink>)}
            <LangSwitch />
            {pwa.canInstall && <button type="button" className="btn small" onClick={pwa.install}>{t("Орнату")}</button>}
            {user ? <span className="me"><NavLink to="/profile" className="user-chip" title={user.email}><span className="avatar" aria-hidden="true">{user.name[0]?.toUpperCase()}</span><span className="user-name">{user.name}</span></NavLink><button type="button" className="btn small" onClick={out}>{t("Шығу")}</button></span>
              : <span className="me"><NavLink to="/login" className="nav-link">{t("Кіру")}</NavLink><Link to="/signup" className="btn small gold">{t("Тіркелу")}</Link></span>}
          </nav>
        </div>
      </header>
      {!online && <div className="banner off" role="alert">{t("Интернет жоқ. Бұрын ашылған беттер мен жобаларыңыз қолжетімді, өзгерістер байланыс келгенде жіберіледі.")}</div>}
      {pwa.updateReady && <div className="banner" role="alert">{t("Жаңа нұсқа дайын.")} <button type="button" className="btn small gold" onClick={pwa.update}>{t("Жаңарту")}</button></div>}
      <main id="main" className="main"><Suspense fallback={<Spinner />}><Outlet /></Suspense></main>
      <footer className="footer"><div className="footer-in"><strong className="wordmark">{t("Тарих")} <b>{t("зертханасы")}</b></strong><span>{t("Қазақ тарихын зерттеуге арналған зертхана")} · React end-term</span><span className="muted-light">{t("Суреттер мен қысқа мәтіндер: Уикипедия, Wikimedia Commons (CC BY-SA)")}</span></div></footer>
    </div>
  );
}
