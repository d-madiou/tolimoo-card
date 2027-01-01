import { defineConfig } from "cf/config";
export default defineConfig({
  worker: {
    name: "tolimoocard",
    entrypoint: "./worker/index.ts",
    compatibilityDate: "2026-12-01",
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*"],
    },
  },
});
