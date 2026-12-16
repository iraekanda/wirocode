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
  ["heroBadge", 80, "Badge hero"],
  ["heroTitle", 120, "Judul hero"],
  ["heroDescription", 300, "Deskripsi hero"],
  ["heroPrimaryCta", 40, "Tombol utama hero"],
  ["heroSecondaryCta", 40, "Tombol sekunder hero"],
  ["trustBarTitle", 60, "Judul standar pengembangan"],
  ["trustBarItems", 250, "Poin standar pengembangan"],
  ["servicesEyebrow", 60, "Label atas layanan"],
  ["servicesTitle", 120, "Judul layanan"],
  ["servicesDescription", 300, "Deskripsi layanan"],
  ["portfolioEyebrow", 60, "Label atas portofolio"],
  ["portfolioTitle", 120, "Judul portofolio"],
  ["portfolioDescription", 300, "Deskripsi portofolio"],
  ["aboutEyebrow", 60, "Label atas tentang"],
  ["aboutTitle", 160, "Judul tentang"],
  ["aboutDescription", 800, "Deskripsi tentang"],
  ["aboutProcessEyebrow", 60, "Label atas cara kerja"],
  ["aboutProcessTitle", 80, "Judul cara kerja"],
  ["aboutFeaturesJson", 8000, "Daftar keunggulan"],
  ["aboutStepsJson", 8000, "Daftar langkah kerja"],
  ["testimonialsEyebrow", 60, "Label atas testimoni"],
  ["testimonialsTitle", 120, "Judul testimoni"],
  ["ctaBadge", 60, "Badge CTA akhir"],
  ["ctaTitle", 160, "Judul CTA akhir"],
  ["ctaDescription", 320, "Deskripsi CTA akhir"],
  ["ctaButtonLabel", 50, "Label tombol CTA akhir"],
  ["footerDescription", 200, "Deskripsi footer"],
  ["footerContactTitle", 60, "Judul kontak footer"],
  ["footerContactDescription", 240, "Deskripsi kontak footer"],
  ["footerSolutionsJson", 4000, "Daftar solusi footer"],
  ["customSectionsJson", 20000, "Bagian kustom beranda"],
  ["sectionOrderJson", 1000, "Urutan bagian beranda"],
  ["showTrustBar", 1, "Tampilkan bar standar pengembangan"],
  ["showServices", 1, "Tampilkan bagian layanan"],
  ["showPortfolio", 1, "Tampilkan bagian portofolio"],
  ["showAbout", 1, "Tampilkan bagian tentang"],
  ["showCtaBanner", 1, "Tampilkan banner CTA"],
  ["instagram", 300, "Instagram"],
  ["facebook", 300, "Facebook"],
  ["linkedin", 300, "LinkedIn"],
  ["tiktok", 300, "TikTok"],
  ["youtube", 300, "YouTube"],
] as const;

export type SettingKey = (typeof settingFields)[number][0];
const urlSettings = new Set(["instagram", "facebook", "linkedin", "tiktok", "youtube"]);
const visibilitySettings = new Set([
  "showTrustBar",
  "showServices",
  "showPortfolio",
  "showAbout",
  "showCtaBanner",
]);

const validThemes = new Set(["light", "tint", "warm", "brand"]);

function isSafeHref(href: string): boolean {
  const trimmed = href.trim();
  if (!trimmed) return false;
  if (/^#[a-z0-9-]+$/i.test(trimmed)) return true;
  if (/^\/(?!\/)[\w\-./#?=&%]*$/.test(trimmed)) return true;
  return isHttpUrl(trimmed);
}

function validateJsonSetting(key: string, text: string, label: string): string | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return `${label} bukan JSON yang valid.`;
  }
  if (!Array.isArray(parsed)) {
    return `${label} harus berupa daftar array.`;
  }

  if (key === "sectionOrderJson") {
    if (parsed.length > 20) return `${label} maksimal 20 bagian.`;
    for (const entry of parsed) {
      if (typeof entry !== "string" || !/^[a-z0-9-]+$/i.test(entry) || entry.length > 60) {
        return `Urutan bagian memuat ID yang tidak valid.`;
      }
    }
    return null;
  }

  if (key === "aboutFeaturesJson" || key === "aboutStepsJson") {
    if (parsed.length > 8) return `${label} maksimal 8 item.`;
    for (const entry of parsed) {
      if (typeof entry !== "object" || entry === null) return `Format item ${label.toLowerCase()} tidak valid.`;
      const obj = entry as Record<string, unknown>;
      const title = typeof obj.title === "string" ? obj.title.trim() : "";
      const description = typeof obj.description === "string" ? obj.description.trim() : "";
      if (!title || title.length > 80) return `Judul pada ${label.toLowerCase()} wajib diisi (maks. 80 karakter).`;
      if (!description || description.length > 240) return `Deskripsi pada ${label.toLowerCase()} wajib diisi (maks. 240 karakter).`;
      if (key === "aboutFeaturesJson" && obj.icon !== undefined && (typeof obj.icon !== "string" || obj.icon.length > 30)) {
        return `Ikon keunggulan tidak valid.`;
      }
    }
    return null;
  }

  if (key === "footerSolutionsJson") {
    if (parsed.length > 10) return `${label} maksimal 10 tautan.`;
    for (const entry of parsed) {
      if (typeof entry !== "object" || entry === null) return `Format tautan footer tidak valid.`;
      const obj = entry as Record<string, unknown>;
      const itemLabel = typeof obj.label === "string" ? obj.label.trim() : "";
      const href = typeof obj.href === "string" ? obj.href.trim() : "";
      if (!itemLabel || itemLabel.length > 80) return `Label solusi footer wajib diisi (maks. 80 karakter).`;
      if (!href || href.length > 200 || !isSafeHref(href)) return `Tautan solusi footer "${itemLabel}" tidak valid.`;
    }
    return null;
  }

  if (key === "customSectionsJson") {
    if (parsed.length > 8) return `${label} maksimal 8 bagian kustom.`;
    for (const entry of parsed) {
      if (typeof entry !== "object" || entry === null) return `Format bagian kustom tidak valid.`;
      const obj = entry as Record<string, unknown>;
      const id = typeof obj.id === "string" ? obj.id.trim() : "";
      const title = typeof obj.title === "string" ? obj.title.trim() : "";
      const theme = typeof obj.theme === "string" ? obj.theme.trim() : "light";
      if (!id || id.length > 40 || !/^[a-z0-9-]+$/i.test(id)) return `ID bagian kustom hanya boleh huruf kecil, angka, dan tanda hubung.`;
      if (!title || title.length > 120) return `Judul bagian kustom wajib diisi (maks. 120 karakter).`;
      if (typeof obj.eyebrow === "string" && obj.eyebrow.trim().length > 60) return `Label atas bagian kustom maksimal 60 karakter.`;
      if (typeof obj.description === "string" && obj.description.trim().length > 400) return `Deskripsi bagian kustom maksimal 400 karakter.`;
      if (typeof obj.navLabel === "string" && obj.navLabel.trim().length > 30) return `Label menu navbar maksimal 30 karakter.`;
      if (!validThemes.has(theme)) return `Tema warna bagian kustom tidak valid.`;
      if (obj.items !== undefined) {
        if (!Array.isArray(obj.items) || obj.items.length > 12) return `Kartu per bagian kustom maksimal 12 item.`;
        for (const card of obj.items) {
          if (typeof card !== "object" || card === null) return `Format kartu bagian kustom tidak valid.`;
          const cObj = card as Record<string, unknown>;
          const cTitle = typeof cObj.title === "string" ? cObj.title.trim() : "";
          const cDesc = typeof cObj.description === "string" ? cObj.description.trim() : "";
          const cMeta = typeof cObj.meta === "string" ? cObj.meta.trim() : "";
          if ((!cTitle && !cDesc) || cTitle.length > 100 || cDesc.length > 300 || cMeta.length > 60) {
            return `Isi kartu bagian kustom tidak valid atau melebihi batas karakter.`;
          }
        }
      }
    }
    return null;
  }

  return null;
}

export function validateSettings(
  body: Record<string, unknown>,
  options: { partial?: boolean } = {},
): { ok: true; value: Record<string, string> } | { ok: false; error: string } {
  const value: Record<string, string> = {};
  for (const [key, max, label] of settingFields) {
    if (options.partial && !(key in body)) continue;
    const raw = body[key];
    const text =
      typeof raw === "boolean" && visibilitySettings.has(key)
        ? raw
          ? "1"
          : "0"
        : typeof raw === "string"
          ? raw.trim()
          : "";
    if (text.length > max) return { ok: false, error: `${label} maksimal ${max} karakter.` };
    if (visibilitySettings.has(key) && text !== "" && text !== "0" && text !== "1") {
      return { ok: false, error: `${label} tidak valid.` };
    }
    if (key.endsWith("Json") && text) {
      const jsonErr = validateJsonSetting(key, text, label);
      if (jsonErr) return { ok: false, error: jsonErr };
    }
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
