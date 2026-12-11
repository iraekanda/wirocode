import { createRemoteJWKSet, jwtVerify } from "jose";

type AdminEnv = Pick<Env, "CF_ACCESS_TEAM_DOMAIN" | "CF_ACCESS_AUD">;

const jwksByIssuer = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

function unauthorized(): Response {
  return Response.json(
    { error: "Autentikasi admin diperlukan." },
    { status: 401, headers: { "Cache-Control": "no-store" } },
  );
}

function unavailable(): Response {
  return Response.json(
    { error: "Autentikasi admin belum dikonfigurasi." },
    { status: 503, headers: { "Cache-Control": "no-store" } },
  );
}

export async function requireAdmin(
  request: Request,
  env: AdminEnv,
): Promise<Response | null> {
  const teamDomain = env.CF_ACCESS_TEAM_DOMAIN?.trim() ?? "";
  const audience = env.CF_ACCESS_AUD?.trim() ?? "";
  if (!teamDomain || !audience) {
    return unavailable();
  }

  let issuer: string;
  try {
    const issuerUrl = new URL(
      teamDomain.startsWith("https://") ? teamDomain : `https://${teamDomain}`,
    );
    if (
      issuerUrl.protocol !== "https:" ||
      issuerUrl.pathname !== "/" ||
      issuerUrl.search ||
      issuerUrl.hash
    ) {
      return unavailable();
    }
    issuer = issuerUrl.origin;
  } catch {
    return unavailable();
  }

  const token = request.headers.get("cf-access-jwt-assertion");
  if (!token) {
    return unauthorized();
  }

  let jwks = jwksByIssuer.get(issuer);
  if (!jwks) {
    jwks = createRemoteJWKSet(new URL("/cdn-cgi/access/certs", issuer));
    jwksByIssuer.set(issuer, jwks);
  }

  try {
    await jwtVerify(token, jwks, { issuer, audience });
    return null;
  } catch {
    return unauthorized();
  }
}
