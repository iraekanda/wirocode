import { clearLocalAdminSessionCookie } from "../../_lib/admin-auth";
import { requireSameOriginJson } from "../../_lib/request-guard";

export const onRequestPost: PagesFunction<Env> = async ({ request }) => {
  const requestError = requireSameOriginJson(request);
  if (requestError) return requestError;

  return Response.json(
    { ok: true },
    {
      headers: {
        "Cache-Control": "no-store",
        "Set-Cookie": clearLocalAdminSessionCookie(),
      },
    },
  );
};
