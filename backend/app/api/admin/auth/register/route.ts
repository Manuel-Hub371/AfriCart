import { NextResponse } from "next/server";
import { db, withDbRetry } from "@/lib/db";
import { getAuthenticatedAdminUser, hashPassword } from "@/lib/auth/authentication";
import { ensureRole } from "@/lib/auth/authorization/permissions";
import { checkRateLimit } from "@/lib/security/rate-limit";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_MAX_LENGTH = 80;
const PASSWORD_MIN_LENGTH = 12;
const PASSWORD_MAX_LENGTH = 128;

function getClientIp(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "127.0.0.1"
  );
}

function isStrongPassword(password: string): boolean {
  return (
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

export async function GET() {
  try {
    const existingAdmin = await db.userRole.findFirst({
      where: { role: { name: "ADMIN" } },
      select: { userId: true },
    });

    return NextResponse.json(
      {
        success: true,
        data: { bootstrapAvailable: !existingAdmin },
      },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch (error: any) {
    console.error("Admin registration mode API error:", error);
    return NextResponse.json(
      { message: "Unable to determine administrator registration mode" },
      { status: 500, headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  }
}

export async function POST(req: Request) {
  const ipAddress = getClientIp(req);
  const ipRateLimit = checkRateLimit(`admin-register:${ipAddress}`, {
    limit: 5,
    windowMs: 60 * 1000,
  });

  if (!ipRateLimit.success) {
    return NextResponse.json(
      { message: "Too many registration attempts. Please try again in 1 minute." },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  try {
    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ message: "Request body must be valid JSON" }, { status: 400 });
    }
    const firstName = typeof body?.firstName === "string" ? body.firstName.trim() : "";
    const lastName = typeof body?.lastName === "string" ? body.lastName.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";
    const confirmPassword = typeof body?.confirmPassword === "string" ? body.confirmPassword : "";

    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      return NextResponse.json({ message: "All required fields must be filled" }, { status: 400 });
    }

    if (firstName.length > NAME_MAX_LENGTH || lastName.length > NAME_MAX_LENGTH) {
      return NextResponse.json({ message: "First and last name must be 80 characters or fewer" }, { status: 400 });
    }

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ message: "A valid email address is required" }, { status: 400 });
    }

    if (password.length < PASSWORD_MIN_LENGTH || password.length > PASSWORD_MAX_LENGTH) {
      return NextResponse.json(
        { message: `Password must be between ${PASSWORD_MIN_LENGTH} and ${PASSWORD_MAX_LENGTH} characters` },
        { status: 400 }
      );
    }

    if (!isStrongPassword(password)) {
      return NextResponse.json(
        { message: "Password must include uppercase, lowercase, number, and special characters" },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json({ message: "Passwords do not match" }, { status: 400 });
    }

    const emailRateLimit = checkRateLimit(`admin-register-email:${email}`, {
      limit: 3,
      windowMs: 60 * 1000,
    });
    if (!emailRateLimit.success) {
      return NextResponse.json(
        { message: "Too many registration attempts for this email. Please try again in 1 minute." },
        { status: 429, headers: { "Retry-After": "60" } }
      );
    }

    const actor = await getAuthenticatedAdminUser();
    const passwordHash = await hashPassword(password);

    const result = await withDbRetry(() =>
      db.$transaction(async (tx) => {
        // Advisory lock must run via $executeRaw: pg_advisory_xact_lock()
        // returns the `void` type, which $queryRaw cannot deserialize (P2010).
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(947321654::bigint)`;

        const existingAdmin = await tx.userRole.findFirst({
          where: { role: { name: "ADMIN" } },
          select: { userId: true },
        });

        let creatorId: string | null = null;
        if (actor) {
          const actorAdmin = await tx.userRole.findFirst({
            where: {
              userId: actor.id,
              role: { name: "ADMIN" },
              user: { deletedAt: null, status: "ACTIVE" },
            },
            select: { userId: true },
          });
          if (actorAdmin) creatorId = actorAdmin.userId;
        }

        if (existingAdmin && !creatorId) {
          throw {
            code: "ADMIN_AUTH_REQUIRED",
            message: "An existing administrator must be signed in to create another administrator account.",
            status: 403,
          };
        }

        const existingUser = await tx.user.findUnique({ where: { email } });
        if (existingUser) {
          throw {
            code: "EMAIL_EXISTS",
            message: "An account with this email already exists",
            status: 400,
          };
        }

        const role = await ensureRole(tx, "ADMIN");
        const user = await tx.user.create({
          data: {
            email,
            passwordHash,
            firstName,
            lastName,
            status: "ACTIVE",
            emailVerified: false,
            emailVerificationStatus: "UNVERIFIED",
            userRoles: {
              create: { roleId: role.id },
            },
          },
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            status: true,
            emailVerified: true,
            emailVerificationStatus: true,
          },
        });

        await tx.auditLog.create({
          data: {
            actorId: creatorId || user.id,
            action: creatorId ? "ADMIN_CREATE_ADMIN" : "ADMIN_BOOTSTRAP",
            targetResource: `User:${user.id}`,
            metadata: {
              firstName,
              lastName,
              email,
              ipAddress,
              bootstrap: !creatorId,
            },
          },
        });

        return { user, bootstrap: !creatorId };
      })
    );

    return NextResponse.json({
      success: true,
      data: { user: result.user },
      message: result.bootstrap
        ? "Administrator account created. You can sign in now."
        : "Administrator account created. The new administrator can sign in immediately.",
    });
  } catch (error: any) {
    if (error?.code === "ADMIN_AUTH_REQUIRED") {
      return NextResponse.json({ message: error.message }, { status: 403 });
    }
    if (error?.code === "EMAIL_EXISTS" || error?.code === "P2002") {
      return NextResponse.json({ message: "An account with this email already exists" }, { status: 400 });
    }

    console.error("Admin registration API error:", error);
    if (
      error?.code === "P1000" ||
      error?.code === "P1001" ||
      error?.message?.includes("Can't reach database server")
    ) {
      return NextResponse.json(
        { message: "Cannot connect to the database. Please verify the DATABASE_URL configuration on Render." },
        { status: 503 }
      );
    }
    return NextResponse.json({ message: "An internal server error occurred" }, { status: 500 });
  }
}
