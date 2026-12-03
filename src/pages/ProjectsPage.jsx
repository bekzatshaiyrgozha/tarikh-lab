import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useDispatch } from "react-redux";
import { useProjects } from "../hooks/useResearchLab";
import { createProject, deleteProject, updateProject } from "../store/projectsSlice";
import { PROJECT_STATUS, PROJECT_TYPES } from "../services/projectsService";
import { useToast } from "../components/Toast";
import { useI18n } from "../i18n/I18n";
import { message } from "../lib/message";
import ProjectForm from "../components/ProjectForm";
import { FaceStack } from "../components/Faces";
import { Empty, ErrorState, Modal, PageHead, Spinner } from "../components/ui";

const TYPE_COLOR = { essay: "#24505f", presentation: "#2a6b55", lesson: "#94192e", research: "#b39459" }; // deep colours, like SapaLine section cards
export default function ProjectsPage() {
  const dispatch = useDispatch(), toast = useToast(), { t } = useI18n(), { items, status, error, saving, reload } = useProjects();
  const [sp, setSp] = useSearchParams(), [editing, setEditing] = useState(null), [removing, setRemoving] = useState(null);
  const form = sp.get("new") ? { mode: "new" } : editing, statusF = sp.get("status") || "";
  const list = useMemo(() => (statusF ? items.filter((p) => p.status === statusF) : items), [items, statusF]);
  const close = () => { setEditing(null); if (sp.get("new")) setSp((s) => { const n = new URLSearchParams(s); n.delete("new"); return n; }, { replace: true }); };
  const save = async (data) => { try { if (form.mode === "new") { await dispatch(createProject(data)).unwrap(); toast(t("Жоба құрылды.")); } else { await dispatch(updateProject({ id: form.project.id, data })).unwrap(); toast(t("Өзгерістер сақталды.")); } close(); } catch (e) { toast(`${t("Сақталмады:")} ${message(e, t)}`, "error"); } };
  const remove = async () => { const p = removing; try { await dispatch(deleteProject({ id: p.id, title: p.title })).unwrap(); toast(t("«{name}» өшірілді.", { name: p.title })); } catch (e) { toast(`${t("Өшірілмеді:")} ${message(e, t)}`, "error"); } setRemoving(null); };
  return (
    <>
      <PageHead kicker={t("Зертхана")} title={t("Зерттеу жобаларым")} sub={t("Эссе, баяндама немесе сабақ үшін тұлғалар жинағы.")}><button type="button" className="btn gold" onClick={() => setSp({ new: "1" })}>+ {t("Жаңа жоба")}</button></PageHead>
      <div className="seg" role="group" aria-label={t("Күйі бойынша")}>{[["", "Барлығы"], ...Object.entries(PROJECT_STATUS)].map(([k, l]) => <button type="button" key={k} aria-pressed={statusF === k} onClick={() => setSp(k ? { status: k } : {})}>{t(l)} <b>{k ? items.filter((p) => p.status === k).length : items.length}</b></button>)}</div>
      {status === "failed" ? <ErrorState error={error} onRetry={reload} /> : status !== "succeeded" ? <Spinner /> : !list.length ? <Empty title={items.length ? t("Бұл күйде жоба жоқ") : t("Әзірге жоба жоқ")} action={<button type="button" className="btn gold" onClick={() => setSp({ new: "1" })}>{t("Алғашқы жобаны құру")}</button>}>{t("Жоба ашып, оған тұлғаларды қосыңыз: зертхана олардың кездесу мүмкіндігін есептейді.")}</Empty> : (
        <ul className="projects">{list.map((p) => (
          <li key={p.id} className="project" style={{ "--c": TYPE_COLOR[p.type] }}>
            <Link to={`/projects/${p.id}`} className="project-art">
              <span className="project-top"><span className="type-chip">{t(PROJECT_TYPES[p.type])}</span><span className={`status s-${p.status}`}>{t(PROJECT_STATUS[p.status])}</span></span>
              <span className="project-faces"><FaceStack ids={p.figureIds || []} /></span>
              <h2>{p.title}</h2>
              {p.question && <span className="q clamp">«{p.question}»</span>}
            </Link>
            <div className="project-foot">
              <div className="project-stats"><div><small>{t("Тұлғалар")}</small><b>{(p.figureIds || []).length}</b></div><div><small>{t("Кездесулер")}</small><b>{p.analysis ? p.analysis.pairs.length : 0}</b></div>{p.dueDate && <div><small>{t("мерзімі")}</small><b className="due">{p.dueDate}</b></div>}</div>
              <div className="actions"><Link className="btn small primary" to={`/projects/${p.id}`}>{t("Ашу")}</Link><button type="button" className="btn small" onClick={() => setEditing({ mode: "edit", project: p })}>{t("Өзгерту")}</button><button type="button" className="btn small danger" onClick={() => setRemoving(p)}>{t("Өшіру")}</button></div>
            </div>
          </li>))}
        </ul>
      )}
      {form && <Modal title={form.mode === "new" ? t("Жаңа жоба") : t("Жобаны өзгерту")} onClose={close}><ProjectForm initial={form.project} saving={saving} onSubmit={save} onCancel={close} /></Modal>}
      {removing && <Modal title={t("Жобаны өшіру")} onClose={() => setRemoving(null)}><p>{t("«{name}» және оның талдауы біржола өшеді. Тұлғалардың өзі каталогта қалады.", { name: removing.title })}</p><div className="actions"><button type="button" className="btn danger" disabled={saving} onClick={remove}>{saving ? t("Өшіріліп жатыр…") : t("Иә, өшіру")}</button><button type="button" className="btn" onClick={() => setRemoving(null)}>{t("Бас тарту")}</button></div></Modal>}
    </>
  );
}
