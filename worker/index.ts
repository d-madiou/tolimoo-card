import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { bodyLimit } from "hono/body-limit";
import { getSignedCookie, setSignedCookie, deleteCookie } from "hono/cookie";
import { config } from "../src/config";
import { weddings } from "../src/templates/weddings";
import { phoneNumber, type Order } from "../src/lib/orders";
import {
  type App,
  details,
  fail,
  limit,
  matches,
  secret,
  settings,
  str,
  token,
} from "./security";

const app = new Hono<App>();
const missing = () =>
  fail(404, "Commande introuvable. Vérifiez vos informations.");
type Row = Omit<Order, "details"> & {
  details: string;
  nonce: string;
  phone: string;
};
function view(row: Row): Order {
  const { code, template, details, amount, status, reason, revision, created } =
    row;
  return {
    code,
    template,
    details: JSON.parse(details),
    amount,
    status,
    reason,
    revision,
    created,
  };
}
app.onError((e, c) =>
  e instanceof HTTPException
    ? c.json({ error: e.message }, e.status)
    : c.json({ error: "Service indisponible. Réessayez." }, 503),
);
app.use("*", async (c, next) => {
  c.header("Cache-Control", "private, no-store");
  c.header("Referrer-Policy", "no-referrer");
  if (c.req.method === "POST") {
    if (
      c.req.header("content-type")?.split(";")[0] !== "application/json" ||
      (c.req.header("origin") &&
        c.req.header("origin") !== new URL(c.req.url).origin)
    )
      fail(403, "Accès refusé.");
  }
  await next();
});
app.use(
  "*",
  bodyLimit({
    maxSize: 8192,
    onError: () => fail(400, "Requête trop grande."),
  }),
);
app.use("*", async (c, next) => {
  if (c.req.method === "POST") {
    const body = await c.req.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body))
      fail(400, "Données invalides.");
    c.set("body", body as Record<string, unknown>);
  }
  await next();
});
app.get("/api/health", (c) => c.json({ status: "ok" }));
app.get("/api/config", (c) =>
  c.json({
    amount: config.priceGNF,
    payment:
      secret(c.env.ORDER_KEY) && secret(c.env.ADMIN_PASSWORD)
        ? settings(c.env)
        : null,
  }),
);
app.post("/api/orders/create", async (c) => {
  if (
    !settings(c.env) ||
    !secret(c.env.ADMIN_PASSWORD) ||
    !secret(c.env.ORDER_KEY)
  )
    fail(503, "Les commandes ne sont pas encore ouvertes.");
  await limit(c, "create", 10);
  const body = c.get("body"),
    phone = phoneNumber(str(body.phone));
  const design = weddings.find((t) => t.id === body.template);
  if (!design || !phone) fail(400, "Vérifiez le modèle et le numéro WhatsApp.");
  const data = details(body.details);
  const nonce = crypto.randomUUID();
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (let i = 0; i < 5; i++) {
    const code =
      "TC-" +
      Array.from(
        crypto.getRandomValues(new Uint8Array(6)),
        (n) => alphabet[n % 32],
      ).join("");
    const result = await c.env.DB.prepare(
      "INSERT INTO orders(code,nonce,phone,template,details,amount) VALUES(?,?,?,?,?,?) ON CONFLICT(code) DO NOTHING",
    )
      .bind(code, nonce, phone, design.id, data, config.priceGNF)
      .run();
    if (result.meta.changes)
      return c.json({ code, token: await token(c.env, nonce) }, 201);
  }
  return fail(503, "Réessayez.");
});
app.post("/api/orders/lookup", async (c) => {
  await limit(c, "lookup", 6);
  const b = c.get("body");
  const row = await c.env.DB.prepare(
    "SELECT nonce,code FROM orders WHERE code=? AND phone=?",
  )
    .bind(str(b.code).toUpperCase(), phoneNumber(str(b.phone)))
    .first<Row>();
  if (!row) return missing();
  return c.json({ code: row.code, token: await token(c.env, row.nonce) });
});
app.post("/api/orders/:action", async (c) => {
  const b = c.get("body"),
    key = str(b.token),
    nonce = key.split(".")[0];
  if (
    !/^[a-f0-9-]{36}\.[a-f0-9]{64}$/.test(key) ||
    !(await matches(key, await token(c.env, nonce)))
  )
    return missing();
  const row = await c.env.DB.prepare("SELECT * FROM orders WHERE nonce=?")
    .bind(nonce)
    .first<Row>();
  if (!row) return missing();
  switch (c.req.param("action")) {
    case "status":
      return c.json({ order: view(row), payment: settings(c.env) });
    case "edit": {
      if (row.status !== "approuvee")
        fail(403, "Attendez la confirmation du paiement.");
      const design = weddings.find((item) => item.id === b.template);
      if (!design || !Number.isSafeInteger(b.revision))
        fail(400, "Modèle ou version incorrecte.");
      if (b.revision !== row.revision)
        fail(
          409,
          "Cette commande a changé. Rouvrez-la avant de modifier votre carte.",
        );
      const data = details(
        b.details,
        (b.details as Partial<Order["details"]> | null)?.date ===
          view(row).details.date,
      );
      const saved = await c.env.DB.prepare(
        `UPDATE orders SET details=?,template=?,revision=revision+1
        WHERE nonce=? AND status='approuvee' AND revision=? RETURNING *`,
      )
        .bind(data, design.id, nonce, row.revision)
        .first<Row>();
      if (!saved)
        fail(
          409,
          "Cette commande a changé. Rouvrez-la avant de modifier votre carte.",
        );
      return c.json(view(saved));
    }
    case "hd": {
      if (row.status !== "approuvee" || b.template !== row.template)
        fail(403, "Accès refusé.");
      const file = await c.env.HD.get(row.template + ".webp", "arrayBuffer");
      if (!file) fail(503, "Fichier indisponible. Réessayez plus tard.");
      return c.body(file, 200, {
        "Content-Type": "image/webp",
        "Cache-Control": "private, no-store",
      });
    }
    case "pay": {
      if (!settings(c.env)) fail(503, "Paiement indisponible.");
      const ref = str(b.reference).toUpperCase();
      if (
        (b.operator !== "orange" && b.operator !== "mtn") ||
        !/^[A-Z0-9][A-Z0-9._/-]{2,63}$/.test(ref)
      )
        fail(400, "Vérifiez la référence et l’opérateur.");
      const result = await c.env.DB.prepare(
        "INSERT INTO payments(operator,reference,code) SELECT ?,?,code FROM orders WHERE code=? AND status IN ('en_attente_paiement','refusee') ON CONFLICT DO NOTHING",
      )
        .bind(b.operator, ref, row.code)
        .run();
      if (!result.meta.changes)
        fail(409, "Référence déjà utilisée ou paiement déjà soumis.");
      return c.json({ ok: true });
    }
    default:
      return missing();
  }
});
const cookie = "__Host-admin";
const options = {
  secure: true,
  httpOnly: true,
  sameSite: "Strict",
  path: "/",
} as const;
app.post("/api/admin/login", async (c) => {
  await limit(c, "login", 5);
  const password = c.env.ADMIN_PASSWORD,
    provided = c.get("body").password;
  if (
    !secret(password) ||
    typeof provided !== "string" ||
    !(await matches(password, provided))
  )
    fail(401, "Connexion refusée.");
  await setSignedCookie(c, cookie, String(Date.now() + 43200000), password, {
    ...options,
    maxAge: 43200,
  });
  return c.json({ ok: true });
});
app.use("/api/admin/*", async (c, next) => {
  const password = c.env.ADMIN_PASSWORD;
  if (
    !secret(password) ||
    !(Number(await getSignedCookie(c, password, cookie)) > Date.now())
  )
    fail(401, "Connectez-vous.");
  await next();
});
app.post("/api/admin/logout", (c) => {
  deleteCookie(c, cookie, options);
  return c.json({ ok: true });
});
app.post("/api/admin/list", async (c) => {
  const db = c.env.DB;
  const search = c.get("body").search ?? "";
  if (typeof search !== "string") fail(400, "Recherche invalide.");
  const q = search.trim().toUpperCase();
  const offset = c.get("body").offset ?? 0;
  if (
    q.length > 80 ||
    typeof offset !== "number" ||
    !Number.isSafeInteger(offset) ||
    offset < 0
  )
    fail(400, "Recherche invalide.");
  const rows = await db
    .prepare(
      `SELECT code,phone,status,created FROM orders o
       WHERE instr(code,?) OR instr(phone,?) OR EXISTS(
         SELECT 1 FROM payments p WHERE p.code=o.code AND instr(p.reference,?)
       )
       ORDER BY status='a_verifier' DESC,created DESC,code LIMIT 50 OFFSET ?`,
    )
    .bind(q, q.replace(/[+ ().-]/g, "") || q, q, offset)
    .all<Row>();
  const totals = await db
    .prepare(
      `SELECT count(*) FILTER(WHERE created>=unixepoch('now','start of day')) today,
       count(*) FILTER(WHERE created>=unixepoch('now','start of month')) month,
       coalesce(sum(amount) FILTER(WHERE approved>=unixepoch('now','start of day')),0) todayRevenue,
       coalesce(sum(amount) FILTER(WHERE approved>=unixepoch('now','start of month')),0) monthRevenue
       FROM orders`,
    )
    .first();
  return c.json({
    ...totals,
    orders: rows.results,
  });
});
app.post("/api/admin/:action", async (c) => {
  const db = c.env.DB,
    b = c.get("body"),
    code = str(b.code),
    action = c.req.param("action");
  if (!/^TC-[A-Z2-9]{6}$/.test(code)) return missing();
  if (action !== "detail") {
    const version = b.revision;
    if (typeof version !== "number" || !Number.isSafeInteger(version))
      fail(400, "Version invalide.");
    let statement: D1PreparedStatement;
    if (action === "correct")
      statement = db
        .prepare(
          "UPDATE orders SET details=?, revision=revision+1 WHERE code=? AND revision=?",
        )
        .bind(details(b.details, true), code, version);
    else if (action === "approve" || action === "refuse") {
      const approve = action === "approve",
        reason = str(b.reason);
      if (!approve && (!reason || reason.length > 300))
        fail(400, "Précisez le motif du refus.");
      statement = db
        .prepare(
          // A mistaken refusal can be reversed. Its reference stays on the order.
          `UPDATE orders SET status=?,reason=?,approved=?,revision=revision+1 WHERE code=? AND revision=? AND status IN (${approve ? "'a_verifier','refusee'" : "'a_verifier'"})`,
        )
        .bind(
          approve ? "approuvee" : "refusee",
          approve ? null : reason,
          approve ? Math.floor(Date.now() / 1000) : null,
          code,
          version,
        );
    } else return missing();
    if (!(await statement.run()).meta.changes)
      fail(409, "Commande modifiée. Rouvrez-la avant de continuer.");
  }
  const row = await db
    .prepare("SELECT * FROM orders WHERE code=?")
    .bind(code)
    .first<Row>();
  if (!row) return missing();
  const payments = await db
    .prepare("SELECT * FROM payments WHERE code=? ORDER BY rowid DESC")
    .bind(code)
    .all();
  const audit = await db
    .prepare("SELECT * FROM audit WHERE code=? ORDER BY revision DESC")
    .bind(code)
    .all();
  return c.json({
    ...view(row),
    phone: row.phone,
    token: await token(c.env, row.nonce),
    payments: payments.results,
    audit: audit.results,
  });
});
app.notFound((c) => c.json({ error: "Introuvable" }, 404));
export default app;
