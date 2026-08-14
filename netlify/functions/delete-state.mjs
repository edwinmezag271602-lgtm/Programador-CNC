// POST /api/delete-state {id} -> borra el estado guardado de un programa
// (se usa para "Quitar" una fila del historial o vaciarlo por completo)
import { getStore } from "@netlify/blobs";

export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }
  try {
    const body = await req.json();
    if (!body.id) {
      return new Response(JSON.stringify({ error: "Falta id" }), {
        status: 400,
        headers: { "content-type": "application/json" },
      });
    }
    const store = getStore("program_status");
    await store.delete(String(body.id));
    return new Response(JSON.stringify({ ok: true, id: body.id }), {
      headers: { "content-type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
};

export const config = { path: "/api/delete-state" };
