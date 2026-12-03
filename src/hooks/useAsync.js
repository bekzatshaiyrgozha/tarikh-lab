import { useCallback, useEffect, useRef, useState } from "react";
import { storage } from "../services/storage";
// Generic data-fetching hook: { data, loading, error, reload }.
// - a cache per key: the same request is not sent twice (back/forward is instant)
// - only the newest request may write the result (old, slow answers are ignored)
const memory = new Map();
const TTL = 5 * 60 * 1000;

const SAVED = "tarikh-lab:saved:";
export function useAsync(key, fetcher, { enabled = true, persist = false } = {}) {
  const cached = key && memory.get(key), fresh = cached && Date.now() - cached.at < TTL;
  const [state, setState] = useState({ data: fresh ? cached.data : null, loading: enabled && !fresh, error: null, saved: null });
  const latest = useRef(0), fn = useRef(fetcher); fn.current = fetcher;
  const run = useCallback((force) => {
    if (!enabled || !key) return; const hit = memory.get(key);
    if (!force && hit && Date.now() - hit.at < TTL) { setState({ data: hit.data, loading: false, error: null, saved: null }); return; }
    const id = ++latest.current; setState((s) => ({ data: s.data, loading: true, error: null }));
    fn.current().then((data) => { memory.set(key, { data, at: Date.now() }); if (persist) storage.set(SAVED + key, { data, at: Date.now() }); if (id === latest.current) setState({ data, loading: false, error: null, saved: null }); })
      .catch((error) => { if (id !== latest.current) return; const copy = persist && error.status !== 404 ? storage.get(SAVED + key, null) : null; setState((s) => (copy ? { data: copy.data, loading: false, error: null, saved: copy.at } : { data: s.data, loading: false, error, saved: null })); });
  }, [key, enabled, persist]);
  useEffect(() => { run(false); return () => { latest.current++; }; }, [run]);
  return { ...state, reload: useCallback(() => run(true), [run]) };
}
