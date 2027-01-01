// Only run against an isolated local Wrangler instance with disposable settings.
import { env } from "node:process";
import assert from "node:assert/strict";
import { randomInt, randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
let cookie = "";
async function post(path, data = {}, status = 200) {
  const response = await globalThis.fetch(
    "http://127.0.0.1:" + env.LOCAL_PORT + "/api/" + path,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie },
      body: JSON.stringify(data),
    },
  );
  assert.equal(response.status, status, path);
  assert.match(response.headers.get("cache-control") || "", /no-store/);
  if (path === "admin/login" && status === 200) {
    const header = response.headers.get("set-cookie");
    for (const part of [
      "Secure",
      "HttpOnly",
      "SameSite=Strict",
      "Max-Age=43200",
    ])
      assert.ok(header.includes(part));
    cookie = header.split(";")[0];
  }
  if (path === "orders/hd" && status === 200) {
    assert.ok(
      (await readFile("private/hd/" + data.template + ".webp")).equals(
        new Uint8Array(await response.arrayBuffer()),
      ),
    );
    return;
  }
  return response.json();
}
const details = {
  bride: "Aïcha",
  groom: "Ali",
  date: "2099-04-07",
  time: "14:00",
  city: "Conakry",
  venue: "Centre",
};
const phone = "+2246" + randomInt(10000000, 100000000);
const body = { phone, details, template: "ivoire", amount: 1 };
for (const action of [
  "list",
  "detail",
  "approve",
  "refuse",
  "correct",
  "logout",
])
  await post("admin/" + action, {}, 401);
await post(
  "orders/create",
  { ...body, details: { ...details, date: "2099-02-31" } },
  400,
);
const { code, token } = await post("orders/create", body, 201);
assert.ok((await post("orders/lookup", { code, phone })).token === token);
await post("orders/lookup", { code, phone: "" }, 404);
const status = async () => (await post("orders/status", { token })).order;
assert.equal((await status()).amount, 5000);
const hd = { token, template: "ivoire" };
await post("orders/hd", hd, 403);
await post(
  "orders/edit",
  { token, details, template: "rose", revision: 0 },
  403,
);
await post(
  "orders/hd",
  { ...hd, token: token.slice(0, -1) + (token.endsWith("a") ? "b" : "a") },
  404,
);
const payment = {
  token,
  operator: "orange",
  reference: randomBytes(10).toString("hex"),
};
await post("orders/pay", payment);
await post("orders/hd", hd, 403);
await post(
  "orders/edit",
  { token, details, template: "rose", revision: 0 },
  403,
);
await post("admin/login", { password: env.ADMIN_PASSWORD });
assert.ok(
  (await post("admin/list", { search: payment.reference })).orders.some(
    (o) => o.code === code,
  ),
);
const refused = await post("admin/refuse", {
  code,
  revision: 1,
  reason: "Non reçu",
});
assert.equal(refused.status, "refusee");
await post("orders/hd", hd, 403);
await post(
  "orders/edit",
  { token, details, template: "rose", revision: 0 },
  403,
);
await post(
  "orders/pay",
  { ...payment, reference: payment.reference.toUpperCase() },
  409,
);
await post("orders/pay", {
  ...payment,
  reference: randomBytes(10).toString("hex"),
});
await post("admin/approve", { code, revision: 1 }, 409);
await post("admin/correct", {
  code,
  revision: 3,
  details: { ...details, venue: "Mairie" },
});
const approved = await post("admin/approve", { code, revision: 4 });
assert.equal(approved.audit.length, 3);
assert.equal(approved.payments.length, 2);
assert.equal((await status()).details.venue, "Mairie");
await post("orders/hd", { token, template: "rose" }, 403);
await post("orders/hd", hd);
const edit = {
  token,
  revision: approved.revision,
  details: { ...details, bride: "Fatou" },
  template: "rose",
  amount: 1,
  status: "refusee",
};
await post("orders/edit", { ...edit, template: "missing" }, 400);
await post("orders/edit", { ...edit, details: { ...details, bride: "" } }, 400);
const saved = await post("orders/edit", edit);
assert.equal(saved.status, "approuvee");
assert.equal(saved.amount, 5000);
assert.equal(saved.details.bride, "Fatou");
assert.equal((await status()).template, "rose");
await post("orders/edit", edit, 409);
await post("orders/hd", hd, 403);
await post("orders/hd", { token, template: "rose" });
await post("orders/edit", {
  ...edit,
  revision: saved.revision,
  template: "ivoire",
});
await post("orders/hd", hd);
assert.ok((await post("admin/list", { search: phone })).todayRevenue >= 5000);
const other = await post("orders/create", { ...body, template: "rose" }, 201);
await post("orders/pay", { ...payment, token: other.token }, 409);
await post("orders/pay", { ...payment, token: other.token, operator: "mtn" });
// A refusal made by mistake is reversed with the same reference.
const mistaken = await post("orders/create", body, 201);
const kept = {
  token: mistaken.token,
  operator: "orange",
  reference: randomBytes(10).toString("hex").toUpperCase(),
};
await post("admin/approve", { code: mistaken.code, revision: 0 }, 409);
await post("orders/pay", kept);
await post("admin/refuse", {
  code: mistaken.code,
  revision: 1,
  reason: "Erreur",
});
await post("orders/hd", { ...hd, token: mistaken.token }, 403);
await post("admin/approve", { code: mistaken.code, revision: 1 }, 409);
const reversed = await post("admin/approve", {
  code: mistaken.code,
  revision: 2,
});
assert.equal(reversed.status, "approuvee");
assert.equal(reversed.reason, null);
assert.deepEqual(
  reversed.payments.map((p) => p.reference),
  [kept.reference],
);
assert.deepEqual(
  reversed.audit.map((entry) => entry.action),
  ["refus_annule", "refusee"],
);
await post("orders/hd", { ...hd, token: mistaken.token });
// Approval is final, and the reference stays reserved.
await post("admin/approve", { code: mistaken.code, revision: 3 }, 409);
await post(
  "admin/refuse",
  { code: mistaken.code, revision: 3, reason: "Non" },
  409,
);
await post("orders/pay", { ...kept, token: other.token }, 409);
await post("admin/logout");
cookie = "";
for (const [path, normal] of [
  ["admin/login", 401],
  ["orders/lookup", 404],
  ["orders/create", 400],
]) {
  const count = path === "admin/login" ? 4 : path === "orders/lookup" ? 4 : 6;
  for (let i = 0; i < count; i++) await post(path, {}, normal);
  await post(path, {}, 429);
}
globalThis.console.log(
  "Order, recovery, session, review, audit, totals, duplicate reference and HD access checks passed",
);
