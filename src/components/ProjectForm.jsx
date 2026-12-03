import { useState } from "react";
import { Field } from "./ui";
import { PROJECT_STATUS, PROJECT_TYPES, validateProject } from "../services/projectsService";
import { useI18n } from "../i18n/I18n";

const EMPTY = { title: "", type: "essay", question: "", dueDate: "", status: "planning" };
export default function ProjectForm({ initial, saving, onSubmit, onCancel }) {
  const { t } = useI18n(), tr = (e) => Object.fromEntries(Object.entries(e).map(([k, m]) => [k, t(m)]));
  const [v, setV] = useState({ ...EMPTY, ...initial }), [errors, setErrors] = useState({}), [touched, setTouched] = useState(false);
  const set = (k) => (e) => { const next = { ...v, [k]: e.target.value }; setV(next); if (touched) setErrors(tr(validateProject(next))); };
  const submit = (e) => { e.preventDefault(); setTouched(true); const er = tr(validateProject(v)); setErrors(er); if (!Object.keys(er).length) onSubmit(v); };
  return (
    <form className="form" onSubmit={submit} noValidate>
      <Field label={t("Жобаның атауы *")} error={errors.title}>{(p) => <input {...p} value={v.title} onChange={set("title")} maxLength={90} autoFocus placeholder={t("мысалы: Алаш қайраткерлері мен ақындар")} />}</Field>
      <div className="row2">
        <Field label={t("Түрі *")} error={errors.type}>{(p) => <select {...p} value={v.type} onChange={set("type")}>{Object.entries(PROJECT_TYPES).map(([k, l]) => <option key={k} value={k}>{t(l)}</option>)}</select>}</Field>
        <Field label={t("Күйі *")} error={errors.status}>{(p) => <select {...p} value={v.status} onChange={set("status")}>{Object.entries(PROJECT_STATUS).map(([k, l]) => <option key={k} value={k}>{t(l)}</option>)}</select>}</Field>
      </div>
      <Field label={t("Тапсыру күні")} error={errors.dueDate}>{(p) => <input {...p} type="date" value={v.dueDate} onChange={set("dueDate")} />}</Field>
      <Field label={t("Зерттеу сұрағы")} error={errors.question} hint={`${v.question.length}/400`}>{(p) => <textarea {...p} rows={3} value={v.question} onChange={set("question")} placeholder={t("мысалы: Абай мен Шоқан кездесе алды ма?")} />}</Field>
      <div className="actions"><button type="submit" className="btn primary" disabled={saving}>{saving ? t("Сақталып жатыр…") : t("Сақтау")}</button><button type="button" className="btn" onClick={onCancel} disabled={saving}>{t("Бас тарту")}</button></div>
    </form>
  );
}
