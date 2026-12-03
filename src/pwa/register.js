import { useSyncExternalStore } from "react";
// Service worker registration, update prompt and install prompt (state for the layout).
let state = { updateReady: false, canInstall: false }, waiting = null, prompt = null, reloading = false;
const subs = new Set(); const set = (p) => { state = { ...state, ...p }; subs.forEach((f) => f()); };

export function registerServiceWorker() {
  if (!("serviceWorker" in navigator) || !import.meta.env.PROD) return;
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); prompt = e; set({ canInstall: true }); });
  addEventListener("appinstalled", () => { prompt = null; set({ canInstall: false }); });
  addEventListener("load", async () => {
    try {
      const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
      if (reg.waiting && navigator.serviceWorker.controller) { waiting = reg.waiting; set({ updateReady: true }); }
      reg.addEventListener("updatefound", () => { const w = reg.installing; w?.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) { waiting = w; set({ updateReady: true }); } }); });
      setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
    } catch (e) { console.warn("Service worker:", e); }
  });
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (reloading) location.reload(); });
}
const api = {
  update() { if (!waiting) return location.reload(); reloading = true; waiting.postMessage({ type: "SKIP_WAITING" }); }, // the new version takes over, the old caches are deleted
  async install() { if (!prompt) return; prompt.prompt(); await prompt.userChoice.catch(() => null); prompt = null; set({ canInstall: false }); },
};
/** Tell the service worker which page was opened inside the app, so a reload works offline later. */
export function reportPage(url) { navigator.serviceWorker?.controller?.postMessage({ type: "PAGE_VISITED", url }); }
export const usePwa = () => ({ ...useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state), ...api });
