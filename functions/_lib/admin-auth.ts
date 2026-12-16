import { createRemoteJWKSet, jwtVerify } from "jose";

type AdminEnv = Pick<
  Env,
  | "CF_ACCESS_TEAM_DOMAIN"
  | "CF_ACCESS_AUD"
  | "LOCAL_ADMIN_USERNAME"
  | "LOCAL_ADMIN_PASSWORD"
>;

const jwksByIssuer = new Map<string, ReturnType<typeof createRemoteJWKSet>>();
const sessionCookieName = "wirocode_admin_session";
const sessionLifetimeSeconds = 8 * 60 * 60;

function isLocalRequest(request: Request): boolean {
  const hostname = new URL(request.url).hostname;
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

function fromBase64Url(value: string): Uint8Array {
  const base64 = value.replaceAll("-", "+").replaceAll("_", "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function timingSafeEqual(left: string, right: string): boolean {
  const leftBytes = new TextEncoder().encode(left);
  const rightBytes = new TextEncoder().encode(right);
  if (leftBytes.length !== rightBytes.length) return false;

  let difference = 0;
  for (let index = 0; index < leftBytes.length; index += 1) {
    difference |= leftBytes[index] ^ rightBytes[index];
  }
  return difference === 0;
}

async function createSessionSignature(
  password: string,
  payload: string,
): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payload),
  );
  return toBase64Url(new Uint8Array(signature));
}

export function getLocalAdminUsername(
  env: Pick<Env, "LOCAL_ADMIN_USERNAME">,
): string {
  return env.LOCAL_ADMIN_USERNAME?.trim() || "admin";
}

export async function createLocalAdminSession(
  username: string,
  password: string,
): Promise<string> {
  const expiresAt = Math.floor(Date.now() / 1000) + sessionLifetimeSeconds;
  const payload = `local-admin:${expiresAt}`;
  const signature = await createSessionSignature(
    `${username}\0${password}`,
    payload,
  );
  return `${payload}.${signature}`;
}

async function hasValidLocalSession(
  request: Request,
  username: string,
  password: string,
): Promise<boolean> {
  const cookie = request.headers
    .get("cookie")
    ?.split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${sessionCookieName}=`));
  if (!cookie) return false;

  const token = cookie.slice(sessionCookieName.length + 1);
  const separator = token.lastIndexOf(".");
  if (separator < 1) return false;

  const payload = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  const prefix = "local-admin:";
  if (!payload.startsWith(prefix)) return false;

  const expiresAt = Number(payload.slice(prefix.length));
  if (
    !Number.isSafeInteger(expiresAt) ||
    expiresAt <= Math.floor(Date.now() / 1000)
  ) {
    return false;
  }

  const expectedSignature = await createSessionSignature(
    `${username}\0${password}`,
    payload,
  );
  if (!timingSafeEqual(signature, expectedSignature)) return false;

  try {
    fromBase64Url(signature);
    return true;
  } catch {
    return false;
  }
}

export function localAdminSessionCookie(token: string): string {
  return `${sessionCookieName}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${sessionLifetimeSeconds}`;
}

export function clearLocalAdminSessionCookie(): string {
  return `${sessionCookieName}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`;
}

export async function verifyLocalAdminCredentials(
  username: string,
  password: string,
  expectedUsername: string,
  expectedPassword: string,
): Promise<boolean> {
  const usernameMatches = timingSafeEqual(username.trim(), expectedUsername);
  const passwordMatches = timingSafeEqual(password, expectedPassword);
  return usernameMatches && passwordMatches;
}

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
    const localUsername = getLocalAdminUsername(env);
    const localPassword = env.LOCAL_ADMIN_PASSWORD?.trim() ?? "";
    if (
      isLocalRequest(request) &&
      localPassword &&
      (await hasValidLocalSession(request, localUsername, localPassword))
    ) {
      return null;
    }
    return localPassword && isLocalRequest(request) ? unauthorized() : unavailable();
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
