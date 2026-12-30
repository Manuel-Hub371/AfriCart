import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/marketplace/stats - Get real-time public marketplace statistics
export async function GET() {
  try {
    const [totalProducts, totalStores, totalCustomers, totalReviews, positiveReviews] = await Promise.all([
      db.product.count({ where: { deletedAt: null, status: "ACTIVE" } }),
      db.store.count({ where: { deletedAt: null, status: "ACTIVE", isPublic: true } }),
      db.customerProfile.count(),
      db.review.count(),
      db.review.count({ where: { rating: { gte: 4 } } }),
    ]);

    // Derived from real reviews; null when there are no reviews yet.
    const satisfactionRate =
      totalReviews > 0 ? Math.round((positiveReviews / totalReviews) * 100) : null;

    return NextResponse.json({
      totalProducts,
      totalStores,
      totalCustomers,
      totalReviews,
      satisfactionRate,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch marketplace statistics" },
      { status: 500 }
    );
  }
}
