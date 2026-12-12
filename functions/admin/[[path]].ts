import { requireAdmin } from "../_lib/admin-auth";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const pathname = new URL(context.request.url).pathname;
  if (pathname === "/admin/login" || pathname === "/admin/login/") {
    const response = await context.next();
    const headers = new Headers(response.headers);
    headers.set("Cache-Control", "no-store");
    headers.set("X-Robots-Tag", "noindex");
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  const authError = await requireAdmin(context.request, context.env);
  if (authError) {
    if (
      authError.status === 401 &&
      context.request.headers.get("accept")?.includes("text/html")
    ) {
      return Response.redirect(
        new URL("/admin/login", context.request.url),
        302,
      );
    }
    return authError;
  }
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
