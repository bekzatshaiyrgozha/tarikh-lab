import { Suspense, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useOnline } from "../hooks/useOnline";
import { useToast } from "../components/Toast";
import { Spinner } from "../components/ui";
import { reportPage, usePwa } from "../pwa/register";

const LINKS = [["/figures", "Тұлғалар"], ["/projects", "Жобаларым", true], ["/dashboard", "Dashboard", true], ["/about", "Жоба туралы"]];
export default function AppLayout() {
  const { user, logout } = useAuth(), online = useOnline(), toast = useToast(), nav = useNavigate(), loc = useLocation(), [open, setOpen] = useState(false), pwa = usePwa();
  useEffect(() => { setOpen(false); reportPage(location.href); }, [loc.pathname, loc.search]);
  const out = async () => { await logout(); toast("Шықтыңыз. Келесі жолы деректеріңіз осында болады."); nav("/"); };
  return (
    <div className="app">
      <a className="skip" href="#main">Мазмұнға өту</a>
      <header className="topbar">
        <div className="topbar-in">
          <Link to="/" className="brand"><span className="logo" aria-hidden="true">⧗</span><span className="wordmark">Тарих <b>зертханасы</b></span></Link>
          <span className={`net ${online ? "on" : "off"}`} role="status">{online ? "Online" : "Offline"}</span>
          <button type="button" className="burger" aria-expanded={open} aria-controls="nav" aria-label="Мәзір" onClick={() => setOpen((o) => !o)}><span /><span /><span /></button>
          <nav id="nav" className={`nav ${open ? "open" : ""}`} aria-label="Негізгі">
            {LINKS.map(([to, label, priv]) => <NavLink key={to} to={to} className="nav-link">{label}{priv && !user ? " 🔒" : ""}</NavLink>)}
            {pwa.canInstall && <button type="button" className="btn small" onClick={pwa.install}>Орнату</button>}
            {user ? <span className="me"><NavLink to="/profile" className="nav-link user" title={user.email}><span className="avatar" aria-hidden="true">{user.name[0]?.toUpperCase()}</span>{user.name}</NavLink><button type="button" className="btn small" onClick={out}>Шығу</button></span>
              : <span className="me"><NavLink to="/login" className="nav-link">Кіру</NavLink><Link to="/signup" className="btn small primary">Тіркелу</Link></span>}
          </nav>
        </div>
      </header>
      {!online && <div className="banner off" role="alert">Интернет жоқ. Бұрын ашылған беттер мен жобаларыңыз қолжетімді, өзгерістер байланыс келгенде жіберіледі.</div>}
      {pwa.updateReady && <div className="banner" role="alert">Жаңа нұсқа дайын. <button type="button" className="btn small primary" onClick={pwa.update}>Жаңарту</button></div>}
      <main id="main" className="main"><Suspense fallback={<Spinner />}><Outlet /></Suspense></main>
      <footer className="footer ornament"><div className="footer-in"><strong className="wordmark">Тарих <b>зертханасы</b></strong><span>Қазақ тарихын зерттеуге арналған зертхана · React end-term</span><span className="muted-light">Суреттер мен қысқа мәтіндер: Уикипедия, Wikimedia Commons (CC BY-SA)</span></div></footer>
    </div>
  );
}
