import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useDispatch } from "react-redux";
import { useProjects } from "../hooks/useResearchLab";
import { createProject, deleteProject, updateProject } from "../store/projectsSlice";
import { PROJECT_STATUS, PROJECT_TYPES } from "../services/projectsService";
import { useToast } from "../components/Toast";
import ProjectForm from "../components/ProjectForm";
import { Empty, ErrorState, Modal, PageHead, Spinner } from "../components/ui";

export default function ProjectsPage() {
  const dispatch = useDispatch(), toast = useToast(), { items, status, error, saving, reload } = useProjects();
  const [sp, setSp] = useSearchParams(), [editing, setEditing] = useState(null), [removing, setRemoving] = useState(null);
  const form = sp.get("new") ? { mode: "new" } : editing, statusF = sp.get("status") || "";
  const list = useMemo(() => (statusF ? items.filter((p) => p.status === statusF) : items), [items, statusF]);
  const close = () => { setEditing(null); if (sp.get("new")) setSp((s) => { const n = new URLSearchParams(s); n.delete("new"); return n; }, { replace: true }); };
  const save = async (data) => { try { if (form.mode === "new") { await dispatch(createProject(data)).unwrap(); toast("Жоба құрылды."); } else { await dispatch(updateProject({ id: form.project.id, data })).unwrap(); toast("Өзгерістер сақталды."); } close(); } catch (e) { toast(`Сақталмады: ${e.message}`, "error"); } };
  const remove = async () => { const p = removing; try { await dispatch(deleteProject({ id: p.id, title: p.title })).unwrap(); toast(`«${p.title}» өшірілді.`); } catch (e) { toast(`Өшірілмеді: ${e.message}`, "error"); } setRemoving(null); };
  return (
    <>
      <PageHead title="Зерттеу жобаларым" sub="Эссе, баяндама немесе сабақ үшін тұлғалар жинағы."><button type="button" className="btn primary" onClick={() => setSp({ new: "1" })}>+ Жаңа жоба</button></PageHead>
      <div className="seg" role="group" aria-label="Күйі бойынша">{[["", "Барлығы"], ...Object.entries(PROJECT_STATUS)].map(([k, l]) => <button type="button" key={k} aria-pressed={statusF === k} onClick={() => setSp(k ? { status: k } : {})}>{l} {k ? `(${items.filter((p) => p.status === k).length})` : `(${items.length})`}</button>)}</div>
      {status === "failed" ? <ErrorState error={error} onRetry={reload} /> : status !== "succeeded" ? <Spinner /> : !list.length ? <Empty title={items.length ? "Бұл күйде жоба жоқ" : "Әзірге жоба жоқ"} action={<button type="button" className="btn primary" onClick={() => setSp({ new: "1" })}>Алғашқы жобаны құру</button>}>Жоба ашып, оған тұлғаларды қосыңыз: зертхана олардың кездесу мүмкіндігін есептейді.</Empty> : (
        <ul className="projects">{list.map((p) => (
          <li key={p.id} className="card project">
            <div className="project-top"><span className="chip">{PROJECT_TYPES[p.type]}</span><span className={`status s-${p.status}`}>{PROJECT_STATUS[p.status]}</span></div>
            <h2><Link to={`/projects/${p.id}`}>{p.title}</Link></h2>
            {p.question && <p className="muted clamp">{p.question}</p>}
            <p className="project-meta"><span>{(p.figureIds || []).length} тұлға</span><span>{p.analysis ? `${p.analysis.pairs.length} кездесу мүмкіндігі` : "әлі талданбаған"}</span>{p.dueDate && <span>мерзімі {p.dueDate}</span>}</p>
            <div className="actions"><Link className="btn small primary" to={`/projects/${p.id}`}>Ашу</Link><button type="button" className="btn small" onClick={() => setEditing({ mode: "edit", project: p })}>Өзгерту</button><button type="button" className="btn small danger" onClick={() => setRemoving(p)}>Өшіру</button></div>
          </li>))}
        </ul>
      )}
      {form && <Modal title={form.mode === "new" ? "Жаңа жоба" : "Жобаны өзгерту"} onClose={close}><ProjectForm initial={form.project} saving={saving} onSubmit={save} onCancel={close} /></Modal>}
      {removing && <Modal title="Жобаны өшіру" onClose={() => setRemoving(null)}><p>«{removing.title}» және оның талдауы біржола өшеді. Тұлғалардың өзі каталогта қалады.</p><div className="actions"><button type="button" className="btn danger" disabled={saving} onClick={remove}>{saving ? "Өшіріліп жатыр…" : "Иә, өшіру"}</button><button type="button" className="btn" onClick={() => setRemoving(null)}>Бас тарту</button></div></Modal>}
    </>
  );
}
