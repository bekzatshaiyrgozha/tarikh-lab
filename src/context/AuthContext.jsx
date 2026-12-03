import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { authMessage, logIn, logOut, signUp, watchUser } from "../services/authService";
import { moveGuestFavorites } from "../services/personalService";
import { firebaseReady } from "../services/firebase";
import { clearProjects } from "../store/projectsSlice";
import { loadFavorites } from "../store/favoritesSlice";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const dispatch = useDispatch();
  const [user, setUser] = useState(null), [loading, setLoading] = useState(true);
  useEffect(() => watchUser(async (u) => { // Firebase keeps the session between visits
    setUser(u ? { uid: u.uid, email: u.email, name: u.displayName || u.email.split("@")[0], createdAt: u.metadata?.creationTime ?? null } : null);
    setLoading(false); dispatch(clearProjects());
    if (u) await moveGuestFavorites().catch(() => 0);
    dispatch(loadFavorites());
  }), [dispatch]);
  const run = useCallback(async (fn) => { try { return await fn(); } catch (e) { throw new Error(authMessage(e)); } }, []);
  const value = useMemo(() => ({
    user, loading, ready: firebaseReady,
    signup: (data) => run(async () => { const u = await signUp(data); setUser((x) => x && { ...x, name: data.name.trim() }); return u; }),
    login: (data) => run(() => logIn(data)),
    logout: () => run(() => logOut()),
  }), [user, loading, run]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() { const c = useContext(AuthContext); if (!c) throw new Error("useAuth must be inside AuthProvider"); return c; }
