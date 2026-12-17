import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

// Développement uniquement (retiré du build) : accès aux stores depuis la console pour tester l'interface.
if (import.meta.env.DEV) {
  void Promise.all([import("./store/donnees"), import("./pages/pieces/etat")]).then(([d, p]) => {
    (window as unknown as Record<string, unknown>).__garage = { useDonnees: d.useDonnees, usePieces: p.usePieces };
  });
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
