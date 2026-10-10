import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth/authentication";
import { db } from "@/lib/db";

const ALLOWED_REASONS = new Set([
  "Inaccurate Information",
  "Counterfeit or Replica",
  "Prohibited Item",
  "Pricing Fraud",
]);

/**
 * POST /api/products/[id]/report
 * Submit a moderation report for a product listing. Requires an authenticated user.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: productId } = await params;

    const body = await request.json().catch(() => ({}));
    const reason = typeof body?.reason === "string" ? body.reason.trim() : "";
    const details = typeof body?.details === "string" ? body.details.trim() : "";

    if (!reason || !ALLOWED_REASONS.has(reason)) {
      return NextResponse.json({ error: "A valid report reason is required" }, { status: 400 });
    }

    if (details.length > 2000) {
      return NextResponse.json({ error: "Report details are too long" }, { status: 400 });
    }

    const product = await db.product.findFirst({
      where: { id: productId, deletedAt: null },
      select: { id: true, name: true },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const message = [
      `Reason: ${reason}`,
      details ? `Details: ${details}` : null,
      `Product: ${product.name} (${product.id})`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const ticket = await db.supportTicket.create({
      data: {
        ticketNumber: `TKT-RPT-${Date.now()}`,
        userId,
        subject: `Product Report: ${product.name}`,
        category: "Products",
        priority: reason === "Counterfeit or Replica" || reason === "Prohibited Item" ? "high" : "medium",
        status: "open",
        message,
      },
      select: { id: true, ticketNumber: true },
    });

    return NextResponse.json({ success: true, reportId: ticket.ticketNumber }, { status: 201 });
  } catch (error: any) {
    console.error("POST /api/products/[id]/report error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to submit report" },
      { status: error.status || 500 }
    );
  }
}
