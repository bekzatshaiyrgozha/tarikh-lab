// The only place that touches localStorage (components never do).
export const storage = {
  get(key, fallback) { try { const v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode or full */ } },
  remove(key) { try { localStorage.removeItem(key); } catch { /* ignore */ } },
};
