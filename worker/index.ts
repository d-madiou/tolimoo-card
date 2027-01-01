import { Hono } from "hono";

const app = new Hono();
app.get("/api/health", (c) => c.json({ status: "ok" }));
app.notFound((c) => c.text("Introuvable", 404));
export default app;
