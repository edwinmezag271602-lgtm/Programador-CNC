// POST /api/pulso-delete {code} -> borra el respaldo en la nube asociado a un código de sync
import { getStore } from "@netlify/blobs";

export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }
  try {
    const body = await req.json();
    const code = String(body.code || "").trim().toUpperCase();
    if (!code) {
      return new Response(JSON.stringify({ error: "Falta code" }), {
        status: 400,
        headers: { "content-type": "application/json" },
      });
    }
    const store = getStore("pulso_sync");
    await store.delete(code);
    return new Response(JSON.stringify({ ok: true }), {
      headers: { "content-type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
};

export const config = { path: "/api/pulso-delete" };
