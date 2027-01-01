import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import { fields, validate } from "../src/lib/details";
import { phoneNumber, type PaymentConfig } from "../src/lib/orders";
import type { Details } from "../src/templates/card";

export type Env = {
  DB: D1Database;
  HD: KVNamespace;
  ADMIN_PASSWORD: string;
  ORDER_KEY: string;
  PAYMENT_CONFIG: string;
};
export type App = {
  Bindings: Env;
  Variables: { body: Record<string, unknown> };
};
export function fail(
  status: 400 | 401 | 403 | 404 | 409 | 429 | 503,
  message: string,
): never {
  throw new HTTPException(status, { message });
}
export function str(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}
export function secret(s: string) {
  return s?.trim().length >= 32 && !s.trim().startsWith("REPLACE");
}
export function settings(env: Env) {
  try {
    const data: PaymentConfig = JSON.parse(env.PAYMENT_CONFIG);
    const whatsapp = phoneNumber(data.whatsapp);
    function account({ name, number }: PaymentConfig["orange"]) {
      if (
        !phoneNumber(number) ||
        !str(name) ||
        /ACCOUNT_NAME|REPLACE/i.test(name)
      )
        throw Error();
      return { name, number };
    }
    if (whatsapp)
      return { whatsapp, orange: account(data.orange), mtn: account(data.mtn) };
  } catch {
    return null;
  }
  return null;
}
export function details(value: unknown, correction = false) {
  const data = {} as Details;
  for (const field of fields) {
    const raw =
      (value as Record<string, unknown> | null)?.[field.key] ??
      (field.optional ? "" : null);
    if (
      typeof raw !== "string" ||
      validate(field, raw, correction) ||
      Array.from(raw).some((char) => char.charCodeAt(0) < 32 && char !== "\n")
    )
      fail(400, "Vérifiez les informations de la carte.");
    data[field.key] = raw.trim();
  }
  const date = new Date(data.date + "T00:00:00Z");
  if (
    !Number.isFinite(+date) ||
    date.toISOString().slice(0, 10) !== data.date ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(data.time)
  )
    fail(400, "Date ou heure incorrecte.");
  return JSON.stringify(data);
}
const encode = (s: string) => new TextEncoder().encode(s);
function hex(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(bytes), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
}
export async function token(env: Env, nonce: string) {
  if (!secret(env.ORDER_KEY)) fail(503, "Service indisponible.");
  const key = await crypto.subtle.importKey(
    "raw",
    encode(env.ORDER_KEY),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return (
    nonce + "." + hex(await crypto.subtle.sign("HMAC", key, encode(nonce)))
  );
}
export async function matches(a: string, b: string) {
  const hash = (s: string) => crypto.subtle.digest("SHA-256", encode(s));
  return crypto.subtle.timingSafeEqual(await hash(a), await hash(b));
}
export async function limit(c: Context<App>, name: string, max: number) {
  const now = Math.floor(Date.now() / 600000);
  const ip = hex(
    await crypto.subtle.digest(
      "SHA-256",
      encode(c.req.header("cf-connecting-ip") || "local"),
    ),
  );
  const db = c.env.DB;
  if (Math.random() < 0.02)
    await db.prepare("DELETE FROM attempts WHERE expires<=?").bind(now).run();
  const hits = await db
    .prepare(
      "INSERT INTO attempts VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits",
    )
    .bind(name + now + ip, now + 1)
    .first<number>("hits");
  if (!hits || hits > max)
    fail(429, "Trop de tentatives. Réessayez dans dix minutes.");
}
