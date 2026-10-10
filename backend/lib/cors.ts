// CORS support for cross-origin requests (frontend/API split).
//
// Same-origin monolith requests are unaffected: CORS headers are only applied when
// the request carries an `Origin` header from an explicitly allowed origin.
// Never uses a wildcard `*` with credentials.
//
// Allowed origins (comma-separated) come from the ALLOWED_ORIGINS env var.
// Falls back to NEXT_PUBLIC_APP_URL and localhost for convenience.

function getAllowedOrigins(): string[] {
  const env = process.env.ALLOWED_ORIGINS;
  if (env) {
    const parsed = env.split(",").map((s) => s.trim()).filter(Boolean);
    if (parsed.length > 0) return parsed;
  }
  const defaults = [process.env.NEXT_PUBLIC_APP_URL, "http://localhost:3000"].filter(
    (v): v is string => Boolean(v),
  );
  return defaults;
}

export function isAllowedOrigin(origin: string | null | undefined): boolean {
  if (!origin) return false;
  return getAllowedOrigins().includes(origin);
}

/** Extracts the origin from a Referer header, tolerating malformed values. */
export function originFromReferer(referer: string | null | undefined): string | null {
  if (!referer) return null;
  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
}

/**
 * CSRF guard for state-changing requests.
 *
 * A cross-site attacker cannot read or set the browser's `Origin` header, so a
 * mutating request whose Origin (or Referer fallback) points at a foreign site —
 * or a browser-declared `Sec-Fetch-Site: cross-site` request with no Origin — is
 * rejected. Same-origin and explicitly allowed origins (the storefront and the
 * separate admin app) pass. Headerless clients (server-to-server, curl) with no
 * cross-site signal are allowed; they do not carry ambient cookie credentials.
 */
export function isStateChangeOriginAllowed(
  origin: string | null | undefined,
  referer: string | null | undefined,
  secFetchSite: string | null | undefined,
  requestOriginUrl: string,
): boolean {
  const effectiveOrigin = origin || originFromReferer(referer);
  if (effectiveOrigin) {
    return effectiveOrigin === requestOriginUrl || isAllowedOrigin(effectiveOrigin);
  }
  // No Origin/Referer: only reject when the browser explicitly says cross-site.
  return secFetchSite !== "cross-site";
}

export const CORS_ALLOWED_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"];
export const CORS_ALLOWED_HEADERS = "Content-Type, Authorization, X-Requested-With";

export function buildCorsHeaders(origin: string | null | undefined, headers = new Headers()): Headers {
  if (!isAllowedOrigin(origin)) return headers;
  headers.set("Access-Control-Allow-Origin", origin as string);
  headers.set("Access-Control-Allow-Credentials", "true");
  headers.set("Access-Control-Allow-Methods", CORS_ALLOWED_METHODS.join(", "));
  headers.set("Access-Control-Allow-Headers", CORS_ALLOWED_HEADERS);
  headers.set("Vary", "Origin");
  return headers;
}

/**
 * Returns a 204 preflight response if the origin is allowed, otherwise null.
 * Returns a Response even for disallowed origins with a 403 to be explicit.
 */
export function handleCorsPreflight(requestOrigin: string | null | undefined): Response | null {
  if (!isAllowedOrigin(requestOrigin)) {
    return new Response(null, { status: 403 });
  }
  return new Response(null, {
    status: 204,
    headers: buildCorsHeaders(requestOrigin),
  });
}
