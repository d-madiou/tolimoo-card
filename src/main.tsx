import { Recovery } from "./components/Recovery";
import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Routes, Route } from "react-router";
import { Home } from "./pages/Home";

import { CreateSkeleton } from "./components/Skeletons";
import "./index.css";
export const Create = lazy(() => import("./pages/Create"));

const OrderPage = lazy(() => import("./pages/Order"));
const Admin = lazy(() => import("./pages/Admin"));
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <div className="flex min-h-dvh flex-col">
        <Routes>
          <Route path="/retrouver" element={<Recovery page />} />
          <Route path="/" element={<Home />} />
          <Route
            path="/creer"
            element={
              <Suspense fallback={<CreateSkeleton />}>
                <Create />
              </Suspense>
            }
          />
          <Route
            path="/commande/:token"
            element={
              <Suspense fallback={<CreateSkeleton />}>
                <OrderPage />
              </Suspense>
            }
          />
          <Route
            path="/admin"
            element={
              <Suspense fallback={<CreateSkeleton />}>
                <Admin />
              </Suspense>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  </StrictMode>,
);

// Lets the logo animation in index.html finish, counted from the page load.
const splash = document.getElementById("splash");
setTimeout(
  () => {
    splash?.classList.add("done");
    setTimeout(() => splash?.remove(), 450);
  },
  Math.max(0, 2400 - performance.now()),
);
