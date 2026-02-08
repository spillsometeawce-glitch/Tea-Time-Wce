import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-3a34bcbc/health", (c) => {
  return c.json({ status: "ok" });
});

app.get("/make-server-3a34bcbc/stories", async (c) => {
  try {
    const stories = await kv.getByPrefix("whisper:");
    return c.json(stories);
  } catch (e) {
    console.error(e);
    return c.json({ error: e.message }, 500);
  }
});

app.post("/make-server-3a34bcbc/stories", async (c) => {
  try {
    const data = await c.req.json();
    await kv.set(`whisper:${data.id}`, data);
    return c.json({ success: true });
  } catch (e) {
    console.error(e);
    return c.json({ error: e.message }, 500);
  }
});

app.delete("/make-server-3a34bcbc/stories/:id", async (c) => {
  try {
    const id = c.req.param("id");
    await kv.del(`whisper:${id}`);
    return c.json({ success: true });
  } catch (e) {
    console.error(e);
    return c.json({ error: e.message }, 500);
  }
});

Deno.serve(app.fetch);