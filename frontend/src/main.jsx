import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { AuthProvider } from "./auth.jsx";
import { MotionProvider } from "./components/motion.jsx";
import { InstallProvider } from "./components/InstallApp.jsx";
import { registerServiceWorker } from "./pwa.js";
import "./index.css";

registerServiceWorker();
if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <MotionProvider>
          <InstallProvider>
            <App />
          </InstallProvider>
        </MotionProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
