import { useCallback, useEffect, useRef, useState } from "react";
// Generic data-fetching hook: { data, loading, error, reload }.
// - a cache per key: the same request is not sent twice (back/forward is instant)
// - only the newest request may write the result (old, slow answers are ignored)
const memory = new Map();
const TTL = 5 * 60 * 1000;

export function useAsync(key, fetcher, { enabled = true } = {}) {
  const cached = key && memory.get(key), fresh = cached && Date.now() - cached.at < TTL;
  const [state, setState] = useState({ data: fresh ? cached.data : null, loading: enabled && !fresh, error: null });
  const latest = useRef(0), fn = useRef(fetcher); fn.current = fetcher;
  const run = useCallback((force) => {
    if (!enabled || !key) return; const hit = memory.get(key);
    if (!force && hit && Date.now() - hit.at < TTL) { setState({ data: hit.data, loading: false, error: null }); return; }
    const id = ++latest.current; setState((s) => ({ data: s.data, loading: true, error: null }));
    fn.current().then((data) => { memory.set(key, { data, at: Date.now() }); if (id === latest.current) setState({ data, loading: false, error: null }); })
      .catch((error) => { if (id === latest.current) setState((s) => ({ data: s.data, loading: false, error })); });
  }, [key, enabled]);
  useEffect(() => { run(false); return () => { latest.current++; }; }, [run]);
  return { ...state, reload: useCallback(() => run(true), [run]) };
}
export const forget = (prefix) => { for (const k of memory.keys()) if (k.startsWith(prefix)) memory.delete(k); };
