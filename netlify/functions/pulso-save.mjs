// POST /api/pulso-save {code, data} -> guarda/actualiza el respaldo completo de Pulso bajo un código de sync
import { getStore } from "@netlify/blobs";

export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }
  try {
    const body = await req.json();
    const code = String(body.code || "").trim().toUpperCase();
    if (!code || code.length < 4 || code.length > 12) {
      return new Response(JSON.stringify({ error: "Código inválido" }), {
        status: 400,
        headers: { "content-type": "application/json" },
      });
    }
    const record = { code, data: body.data || {}, updated_at: new Date().toISOString() };
    const store = getStore("pulso_sync");
    await store.setJSON(code, record);
    return new Response(JSON.stringify({ ok: true, code }), {
      headers: { "content-type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
};

export const config = { path: "/api/pulso-save" };
