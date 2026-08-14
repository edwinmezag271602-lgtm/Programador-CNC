// POST /api/save-state -> guarda/actualiza el estado de UN programa (upsert por id)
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
    const record = {
      id: String(body.id),
      rs: body.rs || "",
      descripcion_os: body.descripcion_os || "",
      parte: body.parte || "",
      estado: body.estado || "OK",
      observaciones: body.observaciones || "",
      updated_at: new Date().toISOString(),
    };
    const store = getStore("program_status");
    await store.setJSON(record.id, record);
    return new Response(JSON.stringify(record), {
      headers: { "content-type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
};

export const config = { path: "/api/save-state" };
