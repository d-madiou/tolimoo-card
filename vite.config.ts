import { existsSync } from "node:fs";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig(({ mode }) => {
  const url = loadEnv(mode, ".", "VITE_").VITE_SITE_URL;
  const origin = url ? new URL(url).origin : "";
  return {
    define: {
      "import.meta.env.HAS_WELCOME": JSON.stringify(
        existsSync("public/welcome.webp"),
      ),
    },
    optimizeDeps: { include: ["@phosphor-icons/react"] },
    plugins: [
      react(),
      tailwindcss(),
      cloudflare(),
      {
        name: "social-preview-origin",
        transformIndexHtml(html) {
          return html.replaceAll("__PUBLIC_ORIGIN__", origin);
        },
      },
    ],
  };
});
