// Favorites and the activity log. Guests keep favorites in the browser; signed-in users in Firestore.
import { collection, deleteDoc, doc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, addDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import { storage } from "./storage";

const GUEST_KEY = "tarikh-lab:guest-favorites";
const user = () => auth?.currentUser ?? null;
const favCol = (u) => collection(db, "users", u.uid, "favorites");

export async function listFavorites() { const u = user(); if (!u) return storage.get(GUEST_KEY, []); return (await getDocs(query(favCol(u), orderBy("addedAt", "desc")))).docs.map((d) => ({ ...d.data(), addedAt: d.data().addedAt?.toMillis?.() ?? Date.now() })); }
export async function addFavorite(f) { const item = { id: f.id, name: f.name, era: f.era, category: f.category }; const u = user(); if (!u) { const list = storage.get(GUEST_KEY, []).filter((x) => x.id !== f.id); storage.set(GUEST_KEY, [{ ...item, addedAt: Date.now() }, ...list]); return { ...item, addedAt: Date.now() }; } await setDoc(doc(favCol(u), String(f.id)), { ...item, addedAt: serverTimestamp() }); return { ...item, addedAt: Date.now() }; }
export async function removeFavorite(id) { const u = user(); if (!u) { storage.set(GUEST_KEY, storage.get(GUEST_KEY, []).filter((x) => x.id !== id)); return id; } await deleteDoc(doc(favCol(u), String(id))); return id; }
/** After login the guest's favorites move into the account. */
export async function moveGuestFavorites() { const list = storage.get(GUEST_KEY, []); if (!user() || !list.length) return 0; for (const f of list) await addFavorite(f); storage.remove(GUEST_KEY); return list.length; }

const fill = (key, vars) => key.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
/** key is a Kazakh text with {placeholders}; the profile page translates it with the values. */
export async function logActivity(key, vars = {}, link = "") { const u = user(); if (!u) return; try { await addDoc(collection(db, "users", u.uid, "activity"), { key, vars, text: fill(key, vars), link, at: serverTimestamp() }); } catch { /* the log must never break the action */ } }
export async function listActivity(n = 12) { const u = user(); if (!u) return []; return (await getDocs(query(collection(db, "users", u.uid, "activity"), orderBy("at", "desc"), limit(n)))).docs.map((d) => ({ id: d.id, ...d.data(), at: d.data().at?.toMillis?.() ?? Date.now() })); }
