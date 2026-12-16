import { json } from "../_lib/cms";

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    const { results } = await env.DB.prepare(
      `SELECT id, title, category, description, image_url AS imageUrl, demo_url AS demoUrl
       FROM portfolio WHERE active = 1 ORDER BY display_order, created_at DESC`,
    ).all();
    return Response.json(results, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Public portfolio query failed", error);
    return json({ error: "Portofolio tidak tersedia." }, 500);
  }
};
