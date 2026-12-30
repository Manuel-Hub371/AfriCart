import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; reviewId: string }> }
) {
  try {
    const { id: productId, reviewId } = await params;

    const review = await db.review.findFirst({
      where: { id: reviewId, productId },
      select: { id: true, helpfulVotes: true },
    });

    if (!review) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }

    const updated = await db.review.update({
      where: { id: reviewId },
      data: { helpfulVotes: { increment: 1 } },
      select: { helpfulVotes: true },
    });

    return NextResponse.json({ helpfulVotes: updated.helpfulVotes });
  } catch (error: any) {
    console.error("POST /api/products/[id]/reviews/[reviewId]/helpful error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to record helpful vote" },
      { status: 500 }
    );
  }
}
