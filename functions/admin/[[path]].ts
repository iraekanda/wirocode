import { requireAdmin } from "../_lib/admin-auth";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const authError = await requireAdmin(context.request, context.env);
  if (authError) return authError;
  const response = await context.next();
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "no-store");
  headers.set("X-Robots-Tag", "noindex");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};
