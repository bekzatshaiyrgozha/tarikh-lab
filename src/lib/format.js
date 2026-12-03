// Dates as 03.12.2026 09:58 — browsers do not all have Kazakh month names.
const two = (n) => String(n).padStart(2, "0");
export const dateTime = (t) => { const d = new Date(t); return `${two(d.getDate())}.${two(d.getMonth() + 1)}.${d.getFullYear()} ${two(d.getHours())}:${two(d.getMinutes())}`; };
export const date = (t) => dateTime(t).slice(0, 10);
