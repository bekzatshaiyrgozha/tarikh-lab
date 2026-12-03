import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut, updateProfile } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db, requireFirebase } from "./firebase";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Password rules from the task: 8+ characters, one number, one special character. */
export function passwordProblems(p) { const out = []; if (p.length < 8) out.push("кемінде 8 таңба"); if (!/\d/.test(p)) out.push("кемінде 1 сан"); if (!/[^A-Za-z0-9\s]/.test(p)) out.push("кемінде 1 арнайы таңба (!@#…)"); return out; }

const MESSAGES = { "auth/email-already-in-use": "Бұл email тіркелген. Кіріп көріңіз.", "auth/invalid-credential": "Email немесе құпиясөз қате.", "auth/wrong-password": "Email немесе құпиясөз қате.", "auth/user-not-found": "Email немесе құпиясөз қате.", "auth/too-many-requests": "Тым көп әрекет. Біраздан кейін қайталаңыз.", "auth/network-request-failed": "Интернет жоқ. Байланысты тексеріңіз.", "auth/invalid-email": "Email дұрыс емес.", "auth/weak-password": "Құпиясөз тым әлсіз." };
export const authMessage = (e) => MESSAGES[e?.code] || e?.message || "Белгісіз қате.";

export const watchUser = (cb) => (auth ? onAuthStateChanged(auth, cb) : (cb(null), () => {}));
export async function signUp({ name, email, password }) {
  requireFirebase(); const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(user, { displayName: name.trim() });
  await setDoc(doc(db, "users", user.uid), { displayName: name.trim(), email: user.email, createdAt: serverTimestamp() }, { merge: true });
  return user;
}
export async function logIn({ email, password }) { requireFirebase(); return (await signInWithEmailAndPassword(auth, email.trim(), password)).user; }
export const logOut = () => (auth ? signOut(auth) : Promise.resolve());
