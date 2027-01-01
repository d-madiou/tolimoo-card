import { defineConfig } from "cf/config";
import wrangler from "./wrangler.json" with { type: "json" };

// Used by the Vite plugin for dev and build. wrangler.json is what gets
// deployed, so shared values come from there.
export default defineConfig({
  worker: {
    name: wrangler.name,
    entrypoint: "./worker/index.ts",
    compatibilityDate: wrangler.compatibility_date,
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: wrangler.assets.run_worker_first,
    },
  },
});
