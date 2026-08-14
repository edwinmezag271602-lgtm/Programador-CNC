// GET /api/states -> devuelve todos los estados guardados (Estado programa + Observaciones)
import { getStore } from "@netlify/blobs";

export default async () => {
  try {
    const store = getStore("program_status");
    const { blobs } = await store.list();
    const results = await Promise.all(
      blobs.map((b) => store.get(b.key, { type: "json" }))
    );
    return new Response(JSON.stringify(results.filter(Boolean)), {
      headers: { "content-type": "application/json", "cache-control": "no-store" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
};

export const config = { path: "/api/states" };
