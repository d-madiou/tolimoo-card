import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router";
import { Home } from "./pages/Home";
import { Create } from "./pages/Create";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <div className="flex min-h-dvh flex-col bg-[#fffaf5] px-5 text-center text-[#471c31]">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/creer" element={<Create />} />
        </Routes>
      </div>
    </BrowserRouter>
  </StrictMode>,
);
