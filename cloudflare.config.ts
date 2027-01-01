import { bindings, defineConfig } from "cf/config";
import wrangler from "./wrangler.json" with { type: "json" };

// Used for dev, build and `cf deploy`. Wrangler commands for D1, KV and secrets
// read wrangler.json, so shared values come from there. Keep the IDs: without
// them a deployment can attach new, empty storage.
export default defineConfig({
  worker: {
    name: wrangler.name,
    entrypoint: "./worker/index.ts",
    compatibilityDate: wrangler.compatibility_date,
    env: {
      DB: bindings.d1({
        id: wrangler.d1_databases[0].database_id,
        name: wrangler.d1_databases[0].database_name,
      }),
      HD: bindings.kv({ id: wrangler.kv_namespaces[0].id }),
    },
    observability: { logs: { enabled: false }, traces: { enabled: false } },
    workersDev: true,
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: wrangler.assets.run_worker_first,
    },
  },
});
