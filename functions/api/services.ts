import type { ServiceRow } from "../_lib/service-input";

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    const { results } = await env.DB.prepare(
      `SELECT id, name, summary, icon, starting_price AS startingPrice
       FROM services
       WHERE active = 1
       ORDER BY display_order, name`,
    ).all<Omit<ServiceRow, "createdAt" | "updatedAt" | "metaTitle" | "metaDescription" | "order" | "active">>();

    return Response.json(results, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Public services query failed", error);
    return Response.json(
      { error: "Informasi layanan sementara tidak tersedia." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
};
