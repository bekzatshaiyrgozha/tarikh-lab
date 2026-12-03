import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import "@fontsource-variable/golos-text";
import "@fontsource-variable/lora";
import "./styles.css";
import { store } from "./store";
import { AuthProvider } from "./context/AuthContext";
import { I18nProvider } from "./i18n/I18n";
import { ToastProvider } from "./components/Toast";
import { registerServiceWorker } from "./pwa/register";
import App from "./App";

registerServiceWorker();
createRoot(document.getElementById("root")).render(<StrictMode><Provider store={store}><I18nProvider><AuthProvider><ToastProvider><App /></ToastProvider></AuthProvider></I18nProvider></Provider></StrictMode>);
