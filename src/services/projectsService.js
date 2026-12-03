// Research projects — the second entity, full CRUD in Firestore under users/{uid}/projects.
// Firestore rules (firestore.rules) let a user read and write ONLY his own documents.
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { auth, db, requireFirebase } from "./firebase";

/**
 * @typedef {Object} Project
 * @property {string} id
 * @property {string} title       3–80 characters
 * @property {string} type        "essay" | "presentation" | "lesson" | "research"
 * @property {string} question    the research question
 * @property {string} dueDate     YYYY-MM-DD or ""
 * @property {string} status      "planning" | "in-progress" | "done"
 * @property {number[]} figureIds figures added by the contemporaries engine
 * @property {Object|null} analysis  result of lib/lifespan.analyze, saved with the project
 */
const uid = () => { requireFirebase(); const u = auth.currentUser; if (!u) throw new Error("Алдымен кіріңіз."); return u.uid; };
const col = () => collection(db, "users", uid(), "projects");
const plain = (d) => { const x = d.data(); return { id: d.id, ...x, createdAt: x.createdAt?.toMillis?.() ?? null, updatedAt: x.updatedAt?.toMillis?.() ?? null }; };

export const PROJECT_TYPES = { essay: "Эссе", presentation: "Презентация", lesson: "Сабақ жоспары", research: "Ғылыми жоба" };
export const PROJECT_STATUS = { planning: "Жоспарда", "in-progress": "Жұмыс үстінде", done: "Аяқталды" };

export function validateProject(p) {
  const e = {}; const title = (p.title || "").trim();
  if (title.length < 3) e.title = "Атауы кемінде 3 таңба болсын."; else if (title.length > 80) e.title = "Атауы 80 таңбадан аспасын.";
  if (!PROJECT_TYPES[p.type]) e.type = "Түрін таңдаңыз.";
  if (!PROJECT_STATUS[p.status]) e.status = "Күйін таңдаңыз.";
  if ((p.question || "").length > 400) e.question = "Сұрақ 400 таңбадан аспасын.";
  if (p.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(p.dueDate)) e.dueDate = "Күні дұрыс емес.";
  return e;
}
const clean = (p) => ({ title: p.title.trim(), type: p.type, question: (p.question || "").trim(), dueDate: p.dueDate || "", status: p.status });

export async function listProjects() { return (await getDocs(query(col(), orderBy("createdAt", "desc")))).docs.map(plain); }
export async function getProject(id) { const d = await getDoc(doc(col(), id)); if (!d.exists()) throw Object.assign(new Error("Жоба табылмады."), { status: 404 }); return plain(d); }
export async function createProject(p) { const ref = await addDoc(col(), { ...clean(p), figureIds: [], analysis: null, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }); return { id: ref.id, ...clean(p), figureIds: [], analysis: null, createdAt: Date.now(), updatedAt: Date.now() }; }
export async function updateProject(id, p) { await updateDoc(doc(col(), id), { ...clean(p), updatedAt: serverTimestamp() }); return { id, ...clean(p), updatedAt: Date.now() }; }
export async function saveLab(id, figureIds, analysis) { await updateDoc(doc(col(), id), { figureIds, analysis, updatedAt: serverTimestamp() }); return { id, figureIds, analysis, updatedAt: Date.now() }; }
export async function deleteProject(id) { await deleteDoc(doc(col(), id)); return id; }
