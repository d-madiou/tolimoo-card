import { existsSync } from "node:fs";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import { config } from "./src/config.ts";

export default defineConfig(({ mode }) => {
  const url = loadEnv(mode, ".", "VITE_").VITE_SITE_URL;
  const origin = url ? new URL(url).origin : "";
  return {
    server: {
      fs: {
        deny: [
          ".env",
          ".env.*",
          "*.{crt,pem}",
          "**/.git/**",
          "**/private/**",
          "**/.dev.vars*",
          "**/.wrangler/**",
        ],
      },
    },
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
        name: "page-metadata",
        transformIndexHtml(html) {
          return {
            html: html.replaceAll("__PUBLIC_ORIGIN__", origin),
            tags: config.noindex
              ? [
                  {
                    tag: "meta",
                    attrs: { name: "robots", content: "noindex" },
                    injectTo: "head",
                  },
                ]
              : [],
          };
        },
      },
    ],
  };
});
