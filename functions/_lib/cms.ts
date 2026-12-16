import { requireAdmin } from "./admin-auth";
import { requireSameOriginJson } from "./request-guard";

export function json(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export type FieldSpec =
  | { key: string; column: string; type: "string"; max: number; required?: boolean; label: string }
  | { key: string; column: string; type: "url"; required?: boolean; label: string }
  | { key: string; column: string; type: "order"; label: string }
  | { key: string; column: string; type: "bool"; label: string };

type Parsed = Record<string, string | number | null>;

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function parseFields(
  fields: FieldSpec[],
  data: Record<string, unknown>,
): { ok: true; value: Parsed } | { ok: false; error: string } {
  const value: Parsed = {};
  for (const field of fields) {
    const raw = data[field.key];
    if (field.type === "string") {
      const text = typeof raw === "string" ? raw.trim() : "";
      if (field.required && !text) return { ok: false, error: `${field.label} wajib diisi.` };
      if (text.length > field.max) {
        return { ok: false, error: `${field.label} maksimal ${field.max} karakter.` };
      }
      value[field.column] = text;
    } else if (field.type === "url") {
      const text = typeof raw === "string" ? raw.trim() : "";
      if (!text) {
        if (field.required) return { ok: false, error: `${field.label} wajib diisi.` };
        value[field.column] = null;
      } else if (text.length > 500 || !(isHttpUrl(text) || /^\/(?!\/)[\w\-./#?=&%]*$/.test(text))) {
        return { ok: false, error: `${field.label} harus berupa URL http(s) atau alamat halaman internal (mis. /demo/nama).` };
      } else {
        value[field.column] = text;
      }
    } else if (field.type === "order") {
      if (typeof raw !== "number" || !Number.isInteger(raw) || raw < 0 || raw > 99999) {
        return { ok: false, error: `${field.label} harus bilangan bulat 0–99.999.` };
      }
      value[field.column] = raw;
    } else {
      if (typeof raw !== "boolean") return { ok: false, error: `${field.label} tidak valid.` };
      value[field.column] = Number(raw);
    }
  }
  return { ok: true, value };
}

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    return typeof body === "object" && body !== null && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/** Membuat handler CRUD admin untuk satu tabel. */
export function createCrud(table: string, fields: FieldSpec[]) {
  const selectList = fields
    .map((f) => (f.column === f.key ? f.column : `${f.column} AS ${f.key}`))
    .map((s) => s.replace(/ AS order$/, ' AS "order"'))
    .join(", ");
  const columns = fields.map((f) => f.column);
  const orderColumn = fields.find((f) => f.type === "order")?.column ?? "created_at";

  const guard = async (request: Request, env: Env, mutating: boolean) => {
    const authError = await requireAdmin(request, env);
    if (authError) return authError;
    if (mutating) return requireSameOriginJson(request);
    return null;
  };

  const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
    const denied = await guard(request, env, false);
    if (denied) return denied;
    try {
      const { results } = await env.DB.prepare(
        `SELECT id, ${selectList}, created_at AS createdAt, updated_at AS updatedAt
         FROM ${table} ORDER BY ${orderColumn}, created_at DESC`,
      ).all<Record<string, unknown>>();
      return json(
        results.map((row) => ({ ...row, active: row.active === 1 || row.active === true })),
      );
    } catch (error) {
      console.error(`Admin ${table} query failed`, error);
      return json({ error: "Data tidak dapat dimuat saat ini." }, 500);
    }
  };

  const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
    const denied = await guard(request, env, true);
    if (denied) return denied;
    const body = await readBody(request);
    if (!body) return json({ error: "Format data tidak valid." }, 400);
    const parsed = parseFields(fields, body);
    if (!parsed.ok) return json({ error: parsed.error }, 400);
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    try {
      await env.DB.prepare(
        `INSERT INTO ${table} (id, ${columns.join(", ")}, created_at, updated_at)
         VALUES (?, ${columns.map(() => "?").join(", ")}, ?, ?)`,
      )
        .bind(id, ...columns.map((c) => parsed.value[c] ?? null), now, now)
        .run();
      return json({ id }, 201);
    } catch (error) {
      console.error(`Admin ${table} insert failed`, error);
      return json({ error: "Data tidak dapat disimpan saat ini." }, 500);
    }
  };

  const onRequestPut: PagesFunction<Env> = async ({ request, env }) => {
    const denied = await guard(request, env, true);
    if (denied) return denied;
    const body = await readBody(request);
    if (!body || typeof body.id !== "string" || !body.id) {
      return json({ error: "ID tidak valid." }, 400);
    }
    const parsed = parseFields(fields, body);
    if (!parsed.ok) return json({ error: parsed.error }, 400);
    try {
      const result = await env.DB.prepare(
        `UPDATE ${table} SET ${columns.map((c) => `${c} = ?`).join(", ")}, updated_at = ? WHERE id = ?`,
      )
        .bind(...columns.map((c) => parsed.value[c] ?? null), new Date().toISOString(), body.id)
        .run();
      if (result.meta.changes === 0) return json({ error: "Data tidak ditemukan." }, 404);
      return json({ id: body.id });
    } catch (error) {
      console.error(`Admin ${table} update failed`, error);
      return json({ error: "Data tidak dapat disimpan saat ini." }, 500);
    }
  };

  const onRequestDelete: PagesFunction<Env> = async ({ request, env }) => {
    const denied = await guard(request, env, true);
    if (denied) return denied;
    const body = await readBody(request);
    if (!body || typeof body.id !== "string" || !body.id) {
      return json({ error: "ID tidak valid." }, 400);
    }
    try {
      const result = await env.DB.prepare(`DELETE FROM ${table} WHERE id = ?`)
        .bind(body.id)
        .run();
      if (result.meta.changes === 0) return json({ error: "Data tidak ditemukan." }, 404);
      return json({ ok: true });
    } catch (error) {
      console.error(`Admin ${table} delete failed`, error);
      return json({ error: "Data tidak dapat dihapus saat ini." }, 500);
    }
  };

  return { onRequestGet, onRequestPost, onRequestPut, onRequestDelete };
}

export const settingFields = [
  ["siteName", 60, "Nama situs"],
  ["siteDescription", 160, "Deskripsi situs (SEO)"],
  ["whatsappNumber", 15, "Nomor WhatsApp"],
  ["whatsappMessage", 300, "Pesan WhatsApp default"],
  ["email", 120, "Email"],
  ["address", 300, "Alamat"],
  ["heroTitle", 120, "Judul hero"],
  ["heroDescription", 300, "Deskripsi hero"],
  ["aboutTitle", 160, "Judul tentang"],
  ["aboutDescription", 800, "Deskripsi tentang"],
  ["footerDescription", 200, "Deskripsi footer"],
  ["instagram", 300, "Instagram"],
  ["facebook", 300, "Facebook"],
  ["linkedin", 300, "LinkedIn"],
  ["tiktok", 300, "TikTok"],
  ["youtube", 300, "YouTube"],
] as const;

export type SettingKey = (typeof settingFields)[number][0];
const urlSettings = new Set(["instagram", "facebook", "linkedin", "tiktok", "youtube"]);

export function validateSettings(
  body: Record<string, unknown>,
): { ok: true; value: Record<string, string> } | { ok: false; error: string } {
  const value: Record<string, string> = {};
  for (const [key, max, label] of settingFields) {
    const raw = body[key];
    const text = typeof raw === "string" ? raw.trim() : "";
    if (text.length > max) return { ok: false, error: `${label} maksimal ${max} karakter.` };
    if (key === "whatsappNumber" && text && !/^628\d{8,12}$/.test(text)) {
      return { ok: false, error: "Nomor WhatsApp harus berformat 628xxxxxxxxxx (tanpa + atau spasi)." };
    }
    if (key === "email" && text && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
      return { ok: false, error: "Format email tidak valid." };
    }
    if (urlSettings.has(key) && text && !isHttpUrl(text)) {
      return { ok: false, error: `${label} harus berupa URL http(s) yang valid.` };
    }
    value[key] = text;
  }
  return { ok: true, value };
}

export async function loadSettings(env: Env): Promise<Record<string, string>> {
  const { results } = await env.DB.prepare("SELECT key, value FROM settings").all<{
    key: string;
    value: string;
  }>();
  const out: Record<string, string> = {};
  for (const [key] of settingFields) out[key] = "";
  for (const row of results) if (row.key in out) out[row.key] = row.value;
  return out;
}

export { readBody };
