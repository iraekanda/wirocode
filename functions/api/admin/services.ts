import { requireAdmin } from "../../_lib/admin-auth";
import { requireSameOriginJson } from "../../_lib/request-guard";
import { readServiceInput, type ServiceRow } from "../../_lib/service-input";

interface StoredServiceRow extends Omit<ServiceRow, "active"> {
  active: number;
}

function jsonResponse(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const authError = await requireAdmin(request, env);
  if (authError) return authError;

  try {
    const { results } = await env.DB.prepare(
      `SELECT id, name, summary, icon, starting_price AS startingPrice,
              display_order AS "order", active, meta_title AS metaTitle,
              meta_description AS metaDescription, created_at AS createdAt,
              updated_at AS updatedAt
       FROM services
       ORDER BY display_order, name`,
    ).all<StoredServiceRow>();
    return jsonResponse(
      results.map((service) => ({
        ...service,
        active: service.active === 1,
      })),
    );
  } catch (error) {
    console.error("Admin services query failed", error);
    return jsonResponse({ error: "Layanan tidak dapat dimuat saat ini." }, 500);
  }
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const authError = await requireAdmin(request, env);
  if (authError) return authError;
  const requestError = requireSameOriginJson(request);
  if (requestError) return requestError;

  const input = await readServiceInput(request, false);
  if (!input.ok) return input.response;

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const service = input.value;

  try {
    await env.DB.prepare(
      `INSERT INTO services (
        id, name, summary, icon, starting_price, display_order, active,
        meta_title, meta_description, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        id,
        service.name,
        service.summary,
        service.icon,
        service.startingPrice,
        service.order,
        Number(service.active),
        service.metaTitle,
        service.metaDescription,
        now,
        now,
      )
      .run();

    return jsonResponse({ id }, 201);
  } catch (error) {
    console.error("Admin service creation failed", error);
    return jsonResponse({ error: "Layanan tidak dapat disimpan saat ini." }, 500);
  }
};

export const onRequestPut: PagesFunction<Env> = async ({ request, env }) => {
  const authError = await requireAdmin(request, env);
  if (authError) return authError;
  const requestError = requireSameOriginJson(request);
  if (requestError) return requestError;

  const input = await readServiceInput(request, true);
  if (!input.ok) return input.response;

  const service = input.value;
  const serviceId = service.id;
  if (!serviceId) {
    return jsonResponse({ error: "ID layanan tidak valid." }, 400);
  }
  const now = new Date().toISOString();
  try {
    const result = await env.DB.prepare(
      `UPDATE services
       SET name = ?, summary = ?, icon = ?, starting_price = ?,
           display_order = ?, active = ?, meta_title = ?,
           meta_description = ?, updated_at = ?
       WHERE id = ?`,
    )
      .bind(
        service.name,
        service.summary,
        service.icon,
        service.startingPrice,
        service.order,
        Number(service.active),
        service.metaTitle,
        service.metaDescription,
        now,
        serviceId,
      )
      .run();

    if (result.meta.changes === 0) {
      return jsonResponse({ error: "Layanan tidak ditemukan." }, 404);
    }
    return jsonResponse({ id: serviceId });
  } catch (error) {
    console.error("Admin service update failed", error);
    return jsonResponse({ error: "Layanan tidak dapat diperbarui saat ini." }, 500);
  }
};

export const onRequestDelete: PagesFunction<Env> = async ({ request, env }) => {
  const authError = await requireAdmin(request, env);
  if (authError) return authError;
  const requestError = requireSameOriginJson(request);
  if (requestError) return requestError;

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 1_024) {
    return jsonResponse({ error: "Permintaan terlalu besar." }, 413);
  }

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > 1_024) {
      return jsonResponse({ error: "Permintaan terlalu besar." }, 413);
    }
    body = JSON.parse(text);
  } catch {
    return jsonResponse({ error: "Format data tidak valid." }, 400);
  }
  if (
    typeof body !== "object" ||
    body === null ||
    !("id" in body) ||
    typeof body.id !== "string" ||
    !/^[\da-f-]{36}$/i.test(body.id)
  ) {
    return jsonResponse({ error: "ID layanan tidak valid." }, 400);
  }

  try {
    const result = await env.DB.prepare("DELETE FROM services WHERE id = ?")
      .bind(body.id)
      .run();
    if (result.meta.changes === 0) {
      return jsonResponse({ error: "Layanan tidak ditemukan." }, 404);
    }
    return jsonResponse({ id: body.id });
  } catch (error) {
    console.error("Admin service deletion failed", error);
    return jsonResponse({ error: "Layanan tidak dapat dihapus saat ini." }, 500);
  }
};
