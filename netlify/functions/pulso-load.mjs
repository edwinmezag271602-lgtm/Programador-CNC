// GET /api/pulso-load?code=XXXX -> devuelve el respaldo guardado para ese código de sync
import { getStore } from "@netlify/blobs";

export default async (req) => {
  if (req.method !== "GET") {
    return new Response("Method not allowed", { status: 405 });
  }
  try {
    const url = new URL(req.url);
    const code = (url.searchParams.get("code") || "").trim().toUpperCase();
    if (!code) {
      return new Response(JSON.stringify({ error: "Falta code" }), {
        status: 400,
        headers: { "content-type": "application/json" },
      });
    }
    const store = getStore("pulso_sync");
    const record = await store.get(code, { type: "json" });
    if (!record) {
      return new Response(JSON.stringify({ error: "No encontrado" }), {
        status: 404,
        headers: { "content-type": "application/json" },
      });
    }
    return new Response(JSON.stringify(record), {
      headers: { "content-type": "application/json", "cache-control": "no-store" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
};

export const config = { path: "/api/pulso-load" };
