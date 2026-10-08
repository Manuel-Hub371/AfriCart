import { readFileSync, existsSync } from "fs";
import path from "path";
import crypto from "crypto";

const BASE = (process.argv.slice(2).find((arg) => !arg.startsWith("--")) || "http://localhost:3001").replace(/\/+$/, "");

type Cookie = { name: string; value: string };

let failures = 0;
const results: string[] = [];
const createdUserIds = new Set<string>();

function check(label: string, pass: boolean, detail?: unknown) {
  results.push(`${pass ? "PASS" : "FAIL"}  ${label}${detail !== undefined ? `  :: ${JSON.stringify(detail)}` : ""}`);
  if (!pass) failures += 1;
}

function setFromEnvFile(filePath: string): void {
  if (!existsSync(filePath)) return;
  for (const rawLine of readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

function collectCookies(res: Response): Cookie[] {
  const headers = res.headers as Headers & { getSetCookie?: () => string[] };
  const values = typeof headers.getSetCookie === "function" ? headers.getSetCookie() : [];
  if (values.length) {
    return values.map((value) => {
      const pair = value.split(";")[0];
      const separator = pair.indexOf("=");
      return { name: pair.slice(0, separator).trim(), value: pair.slice(separator + 1).trim() };
    });
  }
  const single = res.headers.get("set-cookie");
  if (!single) return [];
  return single.split(/,(?=\s*[^;,=\s]+=[^;,]*)/).map((value) => {
    const pair = value.split(";")[0];
    const separator = pair.indexOf("=");
    return { name: pair.slice(0, separator).trim(), value: pair.slice(separator + 1).trim() };
  });
}

async function req(
  endpoint: string,
  opts: { method?: string; body?: unknown; cookies?: Cookie[]; ip?: string } = {}
) {
  const headers: Record<string, string> = {};
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  if (opts.ip) headers["x-forwarded-for"] = opts.ip;
  if (opts.cookies && opts.cookies.length) {
    headers.Cookie = opts.cookies.map((cookie) => `${cookie.name}=${cookie.value}`).join("; ");
  }
  const res = await fetch(`${BASE}${endpoint}`, {
    method: opts.method || (opts.body !== undefined ? "POST" : "GET"),
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    redirect: "manual",
  });
  let json: any = null;
  try {
    json = await res.json();
  } catch {}
  return { res, json };
}

function makePassword(): string {
  return `Aa1!${crypto.randomBytes(18).toString("base64url")}`;
}

function makeEmail(prefix: string): string {
  return `${prefix}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}@test.africart`;
}

function userSummary(row: any) {
  return row
    ? {
        id: row.id,
        email: row.email,
        status: row.status,
        roles: row.userRoles?.map((userRole: any) => userRole.role.name) || [],
      }
    : null;
}

async function readAdminCount(db: any): Promise<number> {
  return db.userRole.count({ where: { role: { name: "ADMIN" } } });
}

async function cleanup(db: any): Promise<void> {
  const ids = [...createdUserIds];
  if (!ids.length) return;
  const resources = ids.map((id) => `User:${id}`);
  await db.$transaction([
    db.passwordResetToken.deleteMany({ where: { userId: { in: ids } } }),
    db.notification.deleteMany({ where: { userId: { in: ids } } }),
    db.session.deleteMany({ where: { userId: { in: ids } } }),
    db.auditLog.deleteMany({ where: { actorId: { in: ids } } }),
    db.auditLog.deleteMany({ where: { targetResource: { in: resources } } }),
    db.customerProfile.deleteMany({ where: { userId: { in: ids } } }),
    db.userRole.deleteMany({ where: { userId: { in: ids } } }),
    db.user.deleteMany({ where: { id: { in: ids } } }),
  ]);
}

async function main() {
  const envArg = process.argv.find((arg) => arg.startsWith("--env="));
  const candidates = [
    envArg && envArg.slice("--env=".length),
    path.join(process.cwd(), ".env.local"),
    path.join(process.cwd(), ".env"),
    path.resolve(process.cwd(), "..", ".env"),
  ].filter((file): file is string => Boolean(file));
  for (const file of candidates) setFromEnvFile(file);

  const { db } = await import("../lib/db");
  console.log(`Admin auth E2E against ${BASE}`);

  let creatorCookies: Cookie[] = [];
  let targetEmail = "";
  let targetPassword = "";

  try {
    const adminCount = await readAdminCount(db);
    const mode = await req("/api/admin/auth/register");
    check(
      "registration mode endpoint responds",
      mode.res.status === 200 && mode.json?.success === true,
      { status: mode.res.status }
    );
    check(
      "registration mode reports the correct bootstrap state",
      mode.json?.data?.bootstrapAvailable === (adminCount === 0),
      { bootstrapAvailable: mode.json?.data?.bootstrapAvailable, adminCount }
    );

    if (adminCount > 0) {
      const existingEmail = (process.env.ADMIN_TEST_EMAIL || "").trim().toLowerCase();
      const existingPassword = process.env.ADMIN_TEST_PASSWORD || "";
      if (!existingEmail || !existingPassword) {
        throw new Error(
          "An administrator already exists. Set ADMIN_TEST_EMAIL and ADMIN_TEST_PASSWORD to run the direct-creation test."
        );
      }

      const wrong = await req("/api/admin/auth/login", {
        body: { email: existingEmail, password: "invalid-password" },
        ip: "198.51.100.10",
      });
      check(
        "existing admin wrong password -> generic 401",
        wrong.res.status === 401 && /invalid admin credentials/i.test(wrong.json?.message || ""),
        { status: wrong.res.status }
      );

      const login = await req("/api/admin/auth/login", {
        body: { email: existingEmail, password: existingPassword },
        ip: "198.51.100.11",
      });
      creatorCookies = collectCookies(login.res);
      check(
        "existing admin login -> session cookies",
        login.res.status === 200 && creatorCookies.length > 0,
        { status: login.res.status, cookieCount: creatorCookies.length }
      );
      check(
        "existing admin login returns ADMIN role",
        (login.json?.data?.user?.roles || []).includes("ADMIN"),
        { roles: login.json?.data?.user?.roles }
      );
    } else {
      const bootstrapEmail = makeEmail("admin-bootstrap");
      const bootstrapPassword = makePassword();
      const bootstrap = await req("/api/admin/auth/register", {
        body: {
          firstName: "Bootstrap",
          lastName: "Admin",
          email: bootstrapEmail,
          password: bootstrapPassword,
          confirmPassword: bootstrapPassword,
        },
        ip: "198.51.100.12",
      });
      check(
        "first administrator registration -> success",
        bootstrap.res.status === 200 && bootstrap.json?.success === true,
        { status: bootstrap.res.status, message: bootstrap.json?.message }
      );

      const bootstrapRow = await db.user.findUnique({
        where: { email: bootstrapEmail },
        include: { userRoles: { include: { role: true } } },
      });
      if (bootstrapRow?.id) createdUserIds.add(bootstrapRow.id);
      check(
        "first administrator is ACTIVE with ADMIN role",
        bootstrapRow?.status === "ACTIVE" && bootstrapRow?.userRoles.some((item: any) => item.role.name === "ADMIN"),
        userSummary(bootstrapRow)
      );

      const bootstrapLogin = await req("/api/admin/auth/login", {
        body: { email: bootstrapEmail, password: bootstrapPassword },
        ip: "198.51.100.13",
      });
      creatorCookies = collectCookies(bootstrapLogin.res);
      check(
        "first administrator can sign in immediately",
        bootstrapLogin.res.status === 200 && creatorCookies.length > 0,
        { status: bootstrapLogin.res.status, cookieCount: creatorCookies.length }
      );
    }

    const blockedEmail = makeEmail("blocked-admin");
    const blockedPassword = makePassword();
    const blocked = await req("/api/admin/auth/register", {
      body: {
        firstName: "Blocked",
        lastName: "Admin",
        email: blockedEmail,
        password: blockedPassword,
        confirmPassword: blockedPassword,
      },
      ip: "198.51.100.14",
    });
    check(
      "unauthenticated registration is blocked after an administrator exists",
      blocked.res.status === 403,
      { status: blocked.res.status, message: blocked.json?.message }
    );

    targetEmail = makeEmail("admin-direct");
    targetPassword = makePassword();
    const created = await req("/api/admin/auth/register", {
      body: {
        firstName: "Direct",
        lastName: "Admin",
        email: targetEmail,
        password: targetPassword,
        confirmPassword: targetPassword,
      },
      cookies: creatorCookies,
      ip: "198.51.100.15",
    });
    check(
      "authenticated administrator creates an active admin directly",
      created.res.status === 200 && created.json?.success === true,
      { status: created.res.status, message: created.json?.message }
    );

    const targetRow = await db.user.findUnique({
      where: { email: targetEmail },
      include: { userRoles: { include: { role: true } } },
    });
    if (targetRow?.id) createdUserIds.add(targetRow.id);
    check(
      "direct-created administrator is ACTIVE with ADMIN role",
      targetRow?.status === "ACTIVE" && targetRow?.userRoles.some((item: any) => item.role.name === "ADMIN"),
      userSummary(targetRow)
    );

    const targetLogin = await req("/api/admin/auth/login", {
      body: { email: targetEmail, password: targetPassword },
      ip: "198.51.100.16",
    });
    const targetCookies = collectCookies(targetLogin.res);
    check(
      "direct-created administrator can sign in",
      targetLogin.res.status === 200 && (targetLogin.json?.data?.user?.roles || []).includes("ADMIN"),
      { status: targetLogin.res.status, cookieCount: targetCookies.length }
    );

    const me = await req("/api/admin/auth/me", { cookies: targetCookies, ip: "198.51.100.17" });
    check(
      "administrator session resolves through /me",
      me.res.status === 200 && (me.json?.data?.user?.roles || []).includes("ADMIN"),
      { status: me.res.status }
    );

    const customerEmail = makeEmail("customer-gate");
    const customerPassword = makePassword();
    const customerRole = await db.role.findUnique({ where: { name: "CUSTOMER" } });
    const customer = await db.user.create({
      data: {
        email: customerEmail,
        firstName: "Customer",
        lastName: "Gate",
        passwordHash: await (await import("bcryptjs")).hash(customerPassword, 10),
        status: "ACTIVE",
        emailVerified: true,
        emailVerificationStatus: "VERIFIED",
        userRoles: customerRole ? { create: [{ roleId: customerRole.id }] } : undefined,
        customerProfile: { create: {} },
      },
      select: { id: true },
    });
    createdUserIds.add(customer.id);
    const customerLogin = await req("/api/admin/auth/login", {
      body: { email: customerEmail, password: customerPassword },
      ip: "198.51.100.18",
    });
    check(
      "customer credentials are rejected by the admin login gate",
      customerLogin.res.status === 401 && /invalid admin credentials/i.test(customerLogin.json?.message || ""),
      { status: customerLogin.res.status }
    );

    const forgot = await req("/api/admin/auth/forgot-password", {
      body: { email: targetEmail },
      ip: "198.51.100.19",
    });
    check("admin password reset request -> generic 200", forgot.res.status === 200, { status: forgot.res.status });
    const resetToken = await db.passwordResetToken.findFirst({
      where: { user: { email: targetEmail } },
      orderBy: { createdAt: "desc" },
    });
    check("password reset token is stored for the new admin", Boolean(resetToken));

    const unknownForgot = await req("/api/admin/auth/forgot-password", {
      body: { email: makeEmail("unknown") },
      ip: "198.51.100.20",
    });
    check("unknown password reset email -> same generic 200", unknownForgot.res.status === 200, {
      status: unknownForgot.res.status,
    });

    const invalidReset = await req("/api/admin/auth/reset-password", {
      body: { token: "invalid-token", password: makePassword() },
      ip: "198.51.100.21",
    });
    check("invalid password reset token -> 400", invalidReset.res.status === 400, { status: invalidReset.res.status });

    const logout = await req("/api/admin/auth/logout", {
      cookies: targetCookies,
      body: {},
      ip: "198.51.100.22",
    });
    const clearedCookies = collectCookies(logout.res);
    check(
      "administrator logout clears both auth cookies",
      logout.res.status === 200 &&
        clearedCookies.length === 2 &&
        clearedCookies.every((cookie) => cookie.value === "") &&
        clearedCookies.some((cookie) => cookie.name === "afriCart_accessToken") &&
        clearedCookies.some((cookie) => cookie.name === "afriCart_refreshToken"),
      { status: logout.res.status, cookieNames: clearedCookies.map((cookie) => cookie.name) }
    );
    const afterLogout = await req("/api/admin/auth/me", {
      cookies: clearedCookies,
      ip: "198.51.100.23",
    });
    check("cleared administrator cookies are rejected", afterLogout.res.status === 401, { status: afterLogout.res.status });

    const revokedPassword = makePassword();
    const revokedCreation = await req("/api/admin/auth/register", {
      body: {
        firstName: "Revoked",
        lastName: "Admin",
        email: makeEmail("revoked-admin"),
        password: revokedPassword,
        confirmPassword: revokedPassword,
      },
      cookies: targetCookies,
      ip: "198.51.100.25",
    });
    check(
      "revoked administrator session cannot create another administrator",
      revokedCreation.res.status === 403,
      { status: revokedCreation.res.status, message: revokedCreation.json?.message }
    );

    let sawRateLimit = false;
    let attempts = 0;
    for (let index = 0; index < 7; index += 1) {
      const response = await req("/api/admin/auth/login", {
        body: { email: targetEmail, password: "invalid-password" },
        ip: "198.51.100.24",
      });
      attempts += 1;
      if (response.res.status === 429) {
        sawRateLimit = true;
        break;
      }
    }
    check("admin login rate limit returns 429", sawRateLimit, { attempts });
  } catch (error: any) {
    check("admin auth E2E completed", false, error?.message || String(error));
  } finally {
    try {
      await cleanup(db);
      if (createdUserIds.size) check("test users cleaned up", true, { removed: createdUserIds.size });
    } catch (error: any) {
      check("test cleanup", false, error?.message || String(error));
    }
    await db.$disconnect();
  }

  console.log(`\n${results.join("\n")}`);
  console.log(`\n${results.length - failures}/${results.length} checks passed`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error("E2E harness crashed:", error);
  process.exit(1);
});
