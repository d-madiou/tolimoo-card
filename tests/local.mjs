// Disposable local D1 and KV. Never read production secrets or print request URLs.
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { randomBytes, randomUUID, randomInt } from "node:crypto";
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as sleep } from "node:timers/promises";
import { env, execPath } from "node:process";
import { createServer } from "node:net";
import config from "../wrangler.json" with { type: "json" };
const listener = createServer();
listener.listen(0, "127.0.0.1");
await once(listener, "listening");
const port = String(listener.address().port);
listener.close();
mkdirSync("private", { recursive: true });
const dir = mkdtempSync("private/test-");
const name = dir + "/wrangler.json";
delete config.assets;
config.main = "../../worker/index.ts";
Object.assign(config.d1_databases[0], {
  migrations_dir: "../../migrations",
  database_id: randomUUID(),
});
config.kv_namespaces[0].id = randomBytes(16).toString("hex");
writeFileSync(name, JSON.stringify(config));
const flags = ["--local", "--config", name, "--persist-to", dir + "/state"];
const binary = "node_modules/.bin/wrangler";
const options = {
  env: { ...env, WRANGLER_SEND_METRICS: "false" },
  stdio: "ignore",
};
const phone = () => "+2246" + randomInt(10000000, 100000000);
const settings = {
  orange: { name: "Test Orange", number: phone() },
  mtn: { name: "Test MTN", number: phone() },
  whatsapp: phone(),
};
const password = randomBytes(32).toString("hex");
const origin = "http://127.0.0.1:" + port;
let server;
async function start(payment) {
  writeFileSync(
    dir + "/.dev.vars",
    `ADMIN_PASSWORD=${password}\nORDER_KEY=${randomBytes(32).toString("hex")}\nPAYMENT_CONFIG='${JSON.stringify(payment)}'\n`,
    { mode: 0o600 },
  );
  server = spawn(
    binary,
    ["dev", "--ip", "127.0.0.1", "--port", port, ...flags],
    options,
  );
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) break;
    if ((await globalThis.fetch(origin + "/api/health").catch(() => null))?.ok)
      return;
    await sleep(150);
  }
  throw Error("Local Wrangler failed to start");
}
async function stop() {
  if (server?.exitCode === null && !server.signalCode) {
    const exit = once(server, "exit");
    server.kill("SIGTERM");
    await exit;
  }
}
try {
  execFileSync(binary, ["d1", "migrations", "apply", "DB", ...flags], options);
  for (const id of ["ivoire", "rose"])
    execFileSync(
      binary,
      [
        "kv",
        "key",
        "put",
        id + ".webp",
        "--binding",
        "HD",
        "--path",
        "private/hd/" + id + ".webp",
        ...flags,
      ],
      options,
    );
  await start({});
  const blocked = await globalThis.fetch(origin + "/api/orders/create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  if (blocked.status !== 503)
    throw Error("Incomplete payment config must block checkout");
  await stop();
  await start(settings);
  execFileSync(execPath, ["tests/orders.mjs"], {
    env: { LOCAL_PORT: port, ADMIN_PASSWORD: password },
    stdio: "inherit",
  });
} finally {
  await stop();
  rmSync(dir, { recursive: true, force: true });
}
