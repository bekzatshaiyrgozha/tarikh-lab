import { useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../context/AuthContext";
import { EMAIL_RE, passwordProblems } from "../services/authService";
import { Field } from "../components/ui";
import AuthArt from "../components/AuthArt";
import { useI18n } from "../i18n/I18n";
import { safeNext } from "./LoginPage";
export default function SignupPage() {
  const { t } = useI18n(), { user, signup, ready } = useAuth(), nav = useNavigate(), [sp] = useSearchParams(), next = safeNext(sp.get("next"));
  const [v, setV] = useState({ name: "", email: "", password: "", confirm: "" }), [shown, setShown] = useState(false), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const errors = useMemo(() => { const e = {}; if (v.name.trim().length < 2) e.name = t("Атыңызды жазыңыз (кемінде 2 таңба)."); if (!EMAIL_RE.test(v.email.trim())) e.email = t("Email дұрыс емес, мысалы: aru@mail.kz"); const p = passwordProblems(v.password); if (p.length) e.password = t("Құпиясөзде: {list}.", { list: p.map((x) => t(x)).join(", ") }); if (v.confirm !== v.password || !v.confirm) e.confirm = t("Құпиясөздер сәйкес емес."); return e; }, [v, t]);
  if (user && !busy) return <Navigate to={next} replace />;
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value }), show = (k) => (shown ? errors[k] : undefined);
  const submit = async (e) => { e.preventDefault(); setShown(true); if (Object.keys(errors).length) return; setBusy(true); setError(""); try { await signup(v); nav(next, { replace: true }); } catch (x) { setError(t(x.message)); setBusy(false); } };
  const rules = [[t("8+ таңба"), v.password.length >= 8], [t("сан"), /\d/.test(v.password)], [t("арнайы таңба"), /[^A-Za-z0-9\s]/.test(v.password)]];
  return (
    <div className="auth-split"><AuthArt /><section className="auth card">
      <h1>{t("Тіркелу")}</h1><p className="muted">{t("Өз зерттеу жобаларыңызды сақтау үшін.")}</p>
      {!ready && <p className="msg-error">{t("Firebase бапталмаған. README-дегі .env нұсқаулығын қараңыз.")}</p>}
      <form className="form" onSubmit={submit} noValidate>
        <Field label={t("Аты-жөні")} error={show("name")}>{(p) => <input {...p} autoComplete="name" value={v.name} onChange={set("name")} autoFocus />}</Field>
        <Field label={t("Email")} error={show("email")}>{(p) => <input {...p} type="email" autoComplete="email" value={v.email} onChange={set("email")} />}</Field>
        <Field label={t("Құпиясөз")} error={show("password")}>{(p) => <input {...p} type="password" autoComplete="new-password" value={v.password} onChange={set("password")} />}</Field>
        <ul className="rules" aria-label={t("Құпиясөз ережелері")}>{rules.map(([t, ok]) => <li key={t} className={ok ? "ok" : ""}>{ok ? "✓" : "○"} {t}</li>)}</ul>
        <Field label={t("Құпиясөзді қайталаңыз")} error={show("confirm")}>{(p) => <input {...p} type="password" autoComplete="new-password" value={v.confirm} onChange={set("confirm")} />}</Field>
        {error && <p className="msg-error" role="alert">{error}</p>}
        <button type="submit" className="btn primary big" disabled={busy}>{busy ? t("Тіркеліп жатыр…") : t("Тіркелу")}</button>
      </form>
      <p>{t("Аккаунт бар ма?")} <Link to="/login">{t("Кіру")}</Link></p>
    </section></div>
  );
}
