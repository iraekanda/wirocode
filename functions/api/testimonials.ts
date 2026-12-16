import { json } from "../_lib/cms";

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    const { results } = await env.DB.prepare(
      `SELECT id, name, company, content FROM testimonials
       WHERE active = 1 ORDER BY display_order, created_at DESC`,
    ).all();
    return Response.json(results, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Public testimonials query failed", error);
    return json({ error: "Testimoni tidak tersedia." }, 500);
  }
};
