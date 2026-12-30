import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; questionId: string }> }
) {
  try {
    const { id: productId, questionId } = await params;

    const question = await db.productQuestion.findFirst({
      where: { id: questionId, productId },
      select: { id: true, helpfulVotes: true },
    });

    if (!question) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    const updated = await db.productQuestion.update({
      where: { id: questionId },
      data: { helpfulVotes: { increment: 1 } },
      select: { helpfulVotes: true },
    });

    return NextResponse.json({ helpfulVotes: updated.helpfulVotes });
  } catch (error: any) {
    console.error("POST /api/products/[id]/questions/[questionId]/helpful error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to record helpful vote" },
      { status: 500 }
    );
  }
}
