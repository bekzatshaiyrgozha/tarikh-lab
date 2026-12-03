import { createContext, useCallback, useContext, useMemo, useState } from "react";
const Ctx = createContext(() => {});
export function ToastProvider({ children }) {
  const [list, setList] = useState([]);
  const push = useCallback((text, kind = "ok") => { const id = Math.random(); setList((l) => [...l, { id, text, kind }]); setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), 4200); }, []);
  const api = useMemo(() => push, [push]);
  return <Ctx.Provider value={api}>{children}<div className="toasts" role="status" aria-live="polite">{list.map((t) => <div key={t.id} className={`toast ${t.kind}`}>{t.text}</div>)}</div></Ctx.Provider>;
}
// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(Ctx);
