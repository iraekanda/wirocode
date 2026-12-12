import {
  createLocalAdminSession,
  localAdminSessionCookie,
  verifyLocalAdminPassword,
} from "../../_lib/admin-auth";
import { requireSameOriginJson } from "../../_lib/request-guard";

function jsonResponse(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const hostname = new URL(request.url).hostname;
  const isLocal =
    hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
  const password = env.LOCAL_ADMIN_PASSWORD?.trim() ?? "";
  if (!isLocal || !password) {
    return jsonResponse(
      { error: "Login lokal belum dikonfigurasi." },
      503,
    );
  }

  const requestError = requireSameOriginJson(request);
  if (requestError) return requestError;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Format login tidak valid." }, 400);
  }
  if (
    typeof body !== "object" ||
    body === null ||
    !("password" in body) ||
    typeof body.password !== "string"
  ) {
    return jsonResponse({ error: "Password wajib diisi." }, 400);
  }

  if (!(await verifyLocalAdminPassword(body.password, password))) {
    return jsonResponse({ error: "Password tidak sesuai." }, 401);
  }

  const session = await createLocalAdminSession(password);
  return Response.json(
    { ok: true },
    {
      headers: {
        "Cache-Control": "no-store",
        "Set-Cookie": localAdminSessionCookie(session),
      },
    },
  );
};
