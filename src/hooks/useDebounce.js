import { useEffect, useState } from "react";
/** The value, but only after it stopped changing for `delay` ms. */
export function useDebounce(value, delay = 400) {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), delay); return () => clearTimeout(t); }, [value, delay]);
  return v;
}
