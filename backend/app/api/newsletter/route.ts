import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checkRateLimit } from "@/lib/security/rate-limit";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/newsletter — records a storefront newsletter subscription.
// Public endpoint, rate limited per IP. Duplicate emails are idempotent.
export async function POST(req: Request) {
  const ipAddress =
    req.headers.get("x-forwarded-for")?.split(",")[0] ||
    req.headers.get("x-real-ip") ||
    "127.0.0.1";

  const rateLimit = checkRateLimit(`newsletter:${ipAddress}`, { limit: 10, windowMs: 60 * 1000 });
  if (!rateLimit.success) {
    return NextResponse.json(
      { message: "Too many requests. Please try again in 1 minute." },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  const { email, source } = (body ?? {}) as { email?: unknown; source?: unknown };
  if (typeof email !== "string" || !EMAIL_RE.test(email.trim())) {
    return NextResponse.json({ message: "A valid email address is required" }, { status: 400 });
  }

  const cleanEmail = email.trim().toLowerCase();
  try {
    await db.newsletterSubscriber.upsert({
      where: { email: cleanEmail },
      update: {},
      create: {
        email: cleanEmail,
        source: typeof source === "string" && source ? source.slice(0, 80) : "storefront",
      },
    });
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { message: error?.message || "Failed to subscribe" },
      { status: 500 }
    );
  }
}