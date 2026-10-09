import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyServerSession } from "./session";
import { getPermissionsForRoles } from "./authorization/permissions";
import { 
  generateAccessToken as jwtGenerateAccessToken, 
  generateRefreshToken as jwtGenerateRefreshToken, 
  verifyToken as jwtVerifyToken, 
  JWTPayload 
} from "./jwt";

export type { JWTPayload };

/**
 * SameSite policy for auth cookies.
 * Defaults to "lax" (same-origin monolith safe). Set COOKIE_SAME_SITE to "none"
 * (with HTTPS) only when the frontend and API are on different sites (true split).
 */
function getCookieSameSite(): "lax" | "none" | "strict" {
  const value = (process.env.COOKIE_SAME_SITE || "lax").toLowerCase();
  if (value === "none" || value === "strict") return value;
  return "lax";
}

/**
 * Cookie attributes shared by all auth cookies.
 */
function authCookieAttributes() {
  const isProd = process.env.NODE_ENV === "production";
  const sameSite = getCookieSameSite();
  return {
    httpOnly: true,
    secure: isProd || sameSite === "none",
    sameSite,
    path: "/",
  } as const;
}


/**
 * Hash a plain text password
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
}

/**
 * Compare plain text password with hashed password
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}

/**
 * Generate access token
 */
export async function generateAccessToken(payload: JWTPayload): Promise<string> {
  return jwtGenerateAccessToken(payload);
}

/**
 * Generate refresh token
 */
export async function generateRefreshToken(payload: Partial<JWTPayload> & { userId: string }): Promise<string> {
  return jwtGenerateRefreshToken(payload);
}

/**
 * Verify token
 */
export async function verifyToken(token: string): Promise<any> {
  return jwtVerifyToken(token);
}

/**
 * Helper to set cookies in API route handler responses
 */
export async function setAuthCookies(payload: JWTPayload) {
  const cookieStore = await cookies();
  
  const accessToken = await generateAccessToken(payload);
  const refreshToken = await generateRefreshToken(payload);

  const attrs = authCookieAttributes();

  cookieStore.set("afriCart_accessToken", accessToken, {
    ...attrs,
    maxAge: 15 * 60, // 15 minutes
  });

  cookieStore.set("afriCart_refreshToken", refreshToken, {
    ...attrs,
    maxAge: 7 * 24 * 60 * 60, // 7 days
  });
}

/**
 * Helper to clear auth cookies on logout
 */
export async function clearAuthCookies() {
  const cookieStore = await cookies();
  
  cookieStore.set("afriCart_accessToken", "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });

  cookieStore.set("afriCart_refreshToken", "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
}

/**
 * Helper to set cookies on a NextResponse (e.g. inside middleware)
 */
export function setResponseCookies(response: NextResponse, accessToken: string, refreshToken: string) {
  const attrs = authCookieAttributes();

  response.cookies.set("afriCart_accessToken", accessToken, {
    ...attrs,
    maxAge: 15 * 60,
  });

  response.cookies.set("afriCart_refreshToken", refreshToken, {
    ...attrs,
    maxAge: 7 * 24 * 60 * 60,
  });
}

/**
 * Format user database record to API response structure (includes legacy role compatibility)
 */
export function formatUserResponse(user: any, rawRoles: string[], permissions: string[]) {
  const hasVendorProfile = !!user.vendorProfile;
  const store = user.vendorProfile?.stores?.[0];

  const roles = [...new Set([
    ...rawRoles,
    ...(hasVendorProfile ? ["VENDOR"] : [])
  ])];

  const isAdmin = roles.some((r) => r.toUpperCase() === "ADMIN");
  const isVendor = roles.some((r) => r.toUpperCase() === "VENDOR") || hasVendorProfile;

  const legacyRole = isAdmin 
    ? "admin" 
    : (isVendor ? "vendor" : "customer");

  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    avatar: user.avatar || null,
    phone: user.phone || "",
    emailVerified: Boolean(user.emailVerified),
    roles,
    role: legacyRole,
    permissions,
    storeName: store?.name || undefined,
    storeStatus: hasVendorProfile 
      ? (store?.status === "ACTIVE" || user.vendorProfile.identityVerificationStatus === "VERIFIED" ? "approved" : "pending") 
      : undefined,
    createdAt: user.createdAt.toISOString()
  };
}

/**
 * Get authenticated user ID from session cookies in API route handlers
 */
export async function getAuthenticatedUserId(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("afriCart_accessToken")?.value;
    const refreshToken = cookieStore.get("afriCart_refreshToken")?.value;

    let decoded: JWTPayload | null = accessToken ? await verifyToken(accessToken) : null;
    if (!decoded?.userId) {
      decoded = refreshToken ? await verifyToken(refreshToken) : null;
    }

    if (!decoded?.userId) return null;

    // Enforce server-side session revocation for tokens that carry a sessionId.
    // Without this, logout and "revoke all sessions" (password reset, admin
    // suspension) would only take effect when the JWT expires — up to 7 days for
    // the refresh token. Login/register/refresh all issue a sessionId, so every
    // new session is revocable; only legacy tokens (pre server-sessions) fall back
    // to signature-only validation.
    if (decoded.sessionId) {
      const serverSession = await verifyServerSession(decoded.sessionId);
      if (!serverSession || serverSession.user.id !== decoded.userId) return null;
    }

    return decoded.userId;
  } catch (err) {
    return null;
  }
}

/**
 * Require authenticated Admin user in API route handlers
 * Returns admin user object or null if unauthenticated / non-admin
 */
export async function getAuthenticatedAdminUser(): Promise<{ id: string; email: string; firstName: string; lastName: string } | null> {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("afriCart_accessToken")?.value;
    const refreshToken = cookieStore.get("afriCart_refreshToken")?.value;

    let decoded = accessToken ? await verifyToken(accessToken) : null;
    const shouldRotate = !decoded?.userId && Boolean(refreshToken);
    if (shouldRotate && refreshToken) {
      decoded = await verifyToken(refreshToken);
    }

    if (!decoded?.userId) return null;

    if (decoded.sessionId) {
      const serverSession = await verifyServerSession(decoded.sessionId);
      if (!serverSession || serverSession.user.id !== decoded.userId) return null;
    }

    const { db } = await import("@/lib/db");
    const user = await db.user.findFirst({
      where: { id: decoded.userId, deletedAt: null },
      include: {
        userRoles: {
          include: { role: true }
        }
      }
    });

    if (!user || user.status !== "ACTIVE") return null;

    const roles = user.userRoles.map((ur) => ur.role.name.toUpperCase());
    const isAdmin = roles.includes("ADMIN");

    if (!isAdmin) return null;

    if (shouldRotate) {
      await setAuthCookies({
        userId: user.id,
        sessionId: decoded.sessionId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles,
        role: "admin",
        permissions: getPermissionsForRoles(roles),
      });
    }

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
    };
  } catch (err) {
    console.error("Failed to verify admin user:", err);
    return null;
  }
}
