import { json, loadSettings } from "../_lib/cms";

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    return Response.json(await loadSettings(env), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Public settings query failed", error);
    return json({ error: "Pengaturan tidak tersedia." }, 500);
  }
};
