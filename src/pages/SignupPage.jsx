import { useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../context/AuthContext";
import { EMAIL_RE, passwordProblems } from "../services/authService";
import { Field } from "../components/ui";
import { safeNext } from "./LoginPage";
export default function SignupPage() {
  const { user, signup, ready } = useAuth(), nav = useNavigate(), [sp] = useSearchParams(), next = safeNext(sp.get("next"));
  const [v, setV] = useState({ name: "", email: "", password: "", confirm: "" }), [shown, setShown] = useState(false), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const errors = useMemo(() => { const e = {}; if (v.name.trim().length < 2) e.name = "Атыңызды жазыңыз (кемінде 2 таңба)."; if (!EMAIL_RE.test(v.email.trim())) e.email = "Email дұрыс емес, мысалы: aru@mail.kz"; const p = passwordProblems(v.password); if (p.length) e.password = `Құпиясөзде: ${p.join(", ")}.`; if (v.confirm !== v.password || !v.confirm) e.confirm = "Құпиясөздер сәйкес емес."; return e; }, [v]);
  if (user && !busy) return <Navigate to={next} replace />;
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value }), show = (k) => (shown ? errors[k] : undefined);
  const submit = async (e) => { e.preventDefault(); setShown(true); if (Object.keys(errors).length) return; setBusy(true); setError(""); try { await signup(v); nav(next, { replace: true }); } catch (x) { setError(x.message); setBusy(false); } };
  const rules = [["8+ таңба", v.password.length >= 8], ["сан", /\d/.test(v.password)], ["арнайы таңба", /[^A-Za-z0-9\s]/.test(v.password)]];
  return (
    <section className="auth card">
      <h1>Тіркелу</h1><p className="muted">Өз зерттеу жобаларыңызды сақтау үшін.</p>
      {!ready && <p className="msg-error">Firebase бапталмаған. README-дегі .env нұсқаулығын қараңыз.</p>}
      <form className="form" onSubmit={submit} noValidate>
        <Field label="Аты-жөні" error={show("name")}>{(p) => <input {...p} autoComplete="name" value={v.name} onChange={set("name")} autoFocus />}</Field>
        <Field label="Email" error={show("email")}>{(p) => <input {...p} type="email" autoComplete="email" value={v.email} onChange={set("email")} />}</Field>
        <Field label="Құпиясөз" error={show("password")}>{(p) => <input {...p} type="password" autoComplete="new-password" value={v.password} onChange={set("password")} />}</Field>
        <ul className="rules" aria-label="Құпиясөз ережелері">{rules.map(([t, ok]) => <li key={t} className={ok ? "ok" : ""}>{ok ? "✓" : "○"} {t}</li>)}</ul>
        <Field label="Құпиясөзді қайталаңыз" error={show("confirm")}>{(p) => <input {...p} type="password" autoComplete="new-password" value={v.confirm} onChange={set("confirm")} />}</Field>
        {error && <p className="msg-error" role="alert">{error}</p>}
        <button type="submit" className="btn primary big" disabled={busy}>{busy ? "Тіркеліп жатыр…" : "Тіркелу"}</button>
      </form>
      <p>Аккаунт бар ма? <Link to="/login">Кіру</Link></p>
    </section>
  );
}
