import { Suspense, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useOnline } from "../hooks/useOnline";
import { useToast } from "../components/Toast";
import { Spinner } from "../components/ui";
import { reportPage, usePwa } from "../pwa/register";
import { LANGS, useI18n } from "../i18n/I18n";

const LINKS = [["/figures", "Тұлғалар"], ["/projects", "Жобаларым", true], ["/dashboard", "Талдау", true]];
const ICONS = {
  logo: "M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9s8 4 8 9",
  help: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4.5M12 17.5h.01",
  install: "M12 3v12M7 10l5 5 5-5M5 21h14",
  logout: "M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M16 17l5-5-5-5M21 12H9",
  lock: "M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11",
};
const Icon = ({ name, size = 20 }) => <svg className="ico" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[name]} /></svg>;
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
          <Link to="/" className="brand"><span className="logo"><Icon name="logo" size={22} /></span><span className="wordmark"><b>{t("Тарих")}</b>{t("зертханасы")}</span></Link>
          {!online && <span className="net off" role="status" title={t("Интернет жоқ")}>Offline</span>}
          <button type="button" className="burger" aria-expanded={open} aria-controls="nav" aria-label={t("Мәзір")} onClick={() => setOpen((o) => !o)}><span /><span /><span /></button>
          <nav id="nav" className={`nav ${open ? "open" : ""}`} aria-label={t("Негізгі")}>
            {LINKS.map(([to, label, priv]) => <NavLink key={to} to={to} className="nav-link">{t(label)}{priv && !user ? <span className="lock" title={t("кіру керек")}><Icon name="lock" size={13} /></span> : null}</NavLink>)}
            <span className="tools"><LangSwitch /><NavLink to="/about" className="help-link icon-btn round" title={t("Жоба туралы")} aria-label={t("Жоба туралы")}><Icon name="help" /><span className="help-text">{t("Жоба туралы")}</span></NavLink>
            {pwa.canInstall && <button type="button" className="icon-btn round" onClick={pwa.install} title={t("Орнату")} aria-label={t("Орнату")}><Icon name="install" /></button>}</span>
            {user ? <span className="me"><NavLink to="/profile" className="user-chip" title={`${user.name} · ${user.email}`}><span className="avatar" aria-hidden="true">{user.name[0]?.toUpperCase()}</span><span className="user-name">{user.name}</span></NavLink><button type="button" className="icon-btn round" onClick={out} title={t("Шығу")} aria-label={t("Шығу")}><Icon name="logout" /><span className="help-text">{t("Шығу")}</span></button></span>
              : <span className="me"><NavLink to="/login" className="nav-link">{t("Кіру")}</NavLink><Link to="/signup" className="btn small dark-pill">{t("Тіркелу")}</Link></span>}
          </nav>
        </div>
      </header>
      {!online && <div className="banner off" role="alert">{t("Интернет жоқ. Бұрын ашылған беттер мен жобаларыңыз қолжетімді, өзгерістер байланыс келгенде жіберіледі.")}</div>}
      {pwa.updateReady && <div className="banner" role="alert">{t("Жаңа нұсқа дайын.")} <button type="button" className="btn small gold" onClick={pwa.update}>{t("Жаңарту")}</button></div>}
      <main id="main" className="main"><Suspense fallback={<Spinner />}><Outlet /></Suspense></main>
    </div>
  );
}
