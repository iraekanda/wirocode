import { requireAdmin } from "../../_lib/admin-auth";
import { json, loadSettings, readBody, validateSettings } from "../../_lib/cms";
import { requireSameOriginJson } from "../../_lib/request-guard";

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  try {
    return json(await loadSettings(env));
  } catch (error) {
    console.error("Admin settings query failed", error);
    return json({ error: "Pengaturan tidak dapat dimuat saat ini." }, 500);
  }
};

export const onRequestPut: PagesFunction<Env> = async ({ request, env }) => {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  const guard = requireSameOriginJson(request);
  if (guard) return guard;
  const body = await readBody(request);
  if (!body) return json({ error: "Format data tidak valid." }, 400);
  const parsed = validateSettings(body, { partial: true });
  if (!parsed.ok) return json({ error: parsed.error }, 400);
  const entries = Object.entries(parsed.value);
  if (entries.length === 0) return json({ ok: true });
  const now = new Date().toISOString();
  try {
    await env.DB.batch(
      entries.map(([key, value]) =>
        env.DB.prepare(
          `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
           ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
        ).bind(key, value, now),
      ),
    );
    return json({ ok: true });
  } catch (error) {
    console.error("Admin settings save failed", error);
    return json({ error: "Pengaturan tidak dapat disimpan saat ini." }, 500);
  }
};
