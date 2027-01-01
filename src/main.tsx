import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router";
import { Home } from "./pages/Home";

import "./index.css";
export const Create = lazy(() => import("./pages/Create"));

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <div className="flex min-h-dvh flex-col px-5 text-center">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/creer"
            element={
              <Suspense fallback={<p role="status">Chargement…</p>}>
                <Create />
              </Suspense>
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  </StrictMode>,
);
