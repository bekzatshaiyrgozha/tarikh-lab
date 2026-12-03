import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../context/AuthContext";
import { EMAIL_RE } from "../services/authService";
import { Field } from "../components/ui";
import AuthArt from "../components/AuthArt";
import { useI18n } from "../i18n/I18n";
export const safeNext = (n) => (n && n.startsWith("/") && !n.startsWith("//") ? n : "/dashboard");
export default function LoginPage() {
  const { t } = useI18n(), { user, login, ready } = useAuth(), nav = useNavigate(), [sp] = useSearchParams(), next = safeNext(sp.get("next"));
  const [v, setV] = useState({ email: "", password: "" }), [errors, setErrors] = useState({}), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  if (user && !busy) return <Navigate to={next} replace />;
  const submit = async (e) => { e.preventDefault(); const er = {}; if (!EMAIL_RE.test(v.email.trim())) er.email = t("Email дұрыс емес."); if (!v.password) er.password = t("Құпиясөзді енгізіңіз."); setErrors(er); if (Object.keys(er).length) return; setBusy(true); setError(""); try { await login(v); nav(next, { replace: true }); } catch (x) { setError(t(x.message)); setBusy(false); } };
  return (
    <div className="auth-split"><AuthArt /><section className="auth card">
      <h1>{t("Кіру")}</h1><p className="muted">{t("Жобаларыңыз бен таңдаулыларыңыз сізді күтіп тұр.")}</p>
      {!ready && <p className="msg-error">{t("Firebase бапталмаған. README-дегі .env нұсқаулығын қараңыз.")}</p>}
      <form className="form" onSubmit={submit} noValidate>
        <Field label={t("Email")} error={errors.email}>{(p) => <input {...p} type="email" autoComplete="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} autoFocus />}</Field>
        <Field label={t("Құпиясөз")} error={errors.password}>{(p) => <input {...p} type="password" autoComplete="current-password" value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} />}</Field>
        {error && <p className="msg-error" role="alert">{error}</p>}
        <button type="submit" className="btn primary big" disabled={busy}>{busy ? t("Кіріп жатыр…") : t("Кіру")}</button>
      </form>
      <p>{t("Аккаунт жоқ па?")} <Link to={`/signup${sp.get("next") ? `?next=${encodeURIComponent(sp.get("next"))}` : ""}`}>{t("Тіркелу")}</Link></p>
    </section></div>
  );
}
