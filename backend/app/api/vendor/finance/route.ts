import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth/authentication";
import { db } from "@/lib/db";

const UNPAID_ITEM_STATUSES = new Set(["REFUNDED", "RETURNED"]);

function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function sumPaidItems(items: Array<{ price: number; quantity: number; status: string }>, orderStatus: string) {
  if (orderStatus === "CANCELLED") return 0;
  return items
    .filter((item) => !UNPAID_ITEM_STATUSES.has(item.status))
    .reduce((sum, item) => sum + Number(item.price || 0) * item.quantity, 0);
}

function percentChange(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return parseFloat((((current - previous) / previous) * 100).toFixed(1));
}

export async function GET(req: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized vendor access" }, { status: 401 });
    }

    const vendorProfile = await db.vendorProfile.findUnique({
      where: { userId },
      include: {
        stores: {
          where: { deletedAt: null },
          take: 1,
        },
      },
    });

    if (!vendorProfile || vendorProfile.stores.length === 0) {
      return NextResponse.json({ error: "Vendor store profile not found" }, { status: 404 });
    }

    const storeId = vendorProfile.stores[0].id;

    const orders = await db.order.findMany({
      where: {
        deletedAt: null,
        orderItems: {
          some: { storeId },
        },
      },
      include: {
        customerProfile: {
          include: {
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        orderItems: {
          where: { storeId },
          select: { price: true, quantity: true, status: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const envFeeRate = Number(process.env.PLATFORM_FEE_RATE);
    const platformFeeRate =
      Number.isFinite(envFeeRate) && envFeeRate >= 0 && envFeeRate <= 1 ? envFeeRate : 0.1;

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    let grossRevenue = 0;
    let completedPayouts = 0;
    let pendingPayouts = 0;

    const periodTotals = {
      current: { gross: 0, completed: 0 },
      previous: { gross: 0, completed: 0 },
    };

    const revenueByDay = new Map<string, number>();

    const transactions = orders.map((o) => {
      const u = o.customerProfile?.user;
      const customerName = u
        ? [u.firstName, u.lastName].filter(Boolean).join(" ").trim() || u.email || null
        : null;

      const vendorGrossAmount = sumPaidItems(o.orderItems, o.status);
      const fee = vendorGrossAmount * platformFeeRate;
      const netAmount = vendorGrossAmount - fee;
      const createdAt = new Date(o.createdAt);
      const hasPaidItems = vendorGrossAmount > 0 && o.status !== "CANCELLED";

      if (hasPaidItems) {
        grossRevenue += vendorGrossAmount;
        if (o.status === "DELIVERED") {
          completedPayouts += netAmount;
        } else {
          pendingPayouts += netAmount;
        }

        if (createdAt >= startOfMonth) {
          periodTotals.current.gross += vendorGrossAmount;
          if (o.status === "DELIVERED") periodTotals.current.completed += netAmount;
        } else if (createdAt >= startOfPrevMonth) {
          periodTotals.previous.gross += vendorGrossAmount;
          if (o.status === "DELIVERED") periodTotals.previous.completed += netAmount;
        }

        const key = dayKey(createdAt);
        revenueByDay.set(key, (revenueByDay.get(key) || 0) + vendorGrossAmount);
      }

      const hasRefunds = o.orderItems.some((item) => UNPAID_ITEM_STATUSES.has(item.status));
      const status =
        o.status === "CANCELLED"
          ? "Cancelled"
          : hasRefunds && !hasPaidItems
          ? "Refunded"
          : o.status === "DELIVERED"
          ? "Completed"
          : "Pending";

      return {
        id: o.id.slice(0, 8).toUpperCase(),
        fullId: o.id,
        customer: customerName,
        type: "Sale",
        grossAmount: vendorGrossAmount,
        fee,
        netAmount,
        status,
        date: createdAt.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
      };
    });

    const totalPlatformFee = grossRevenue * platformFeeRate;
    const netEarnings = grossRevenue - totalPlatformFee;

    const currentNet = periodTotals.current.gross - periodTotals.current.gross * platformFeeRate;
    const previousNet = periodTotals.previous.gross - periodTotals.previous.gross * platformFeeRate;

    const revenueSeries = Array.from({ length: 30 }, (_, index) => {
      const currentDate = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() - (29 - index)
      );
      const previousDate = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        currentDate.getDate() - 30
      );
      return {
        label: currentDate.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        current: parseFloat((revenueByDay.get(dayKey(currentDate)) || 0).toFixed(2)),
        previous: parseFloat((revenueByDay.get(dayKey(previousDate)) || 0).toFixed(2)),
      };
    });

    const hasAnyRevenueData = orders.some((o) => o.status !== "CANCELLED" && sumPaidItems(o.orderItems, o.status) > 0);

    return NextResponse.json({
      summary: {
        grossRevenue: parseFloat(grossRevenue.toFixed(2)),
        platformFees: parseFloat(totalPlatformFee.toFixed(2)),
        netEarnings: parseFloat(netEarnings.toFixed(2)),
        completedPayouts: parseFloat(completedPayouts.toFixed(2)),
        pendingPayouts: parseFloat(pendingPayouts.toFixed(2)),
      },
      changes: {
        grossRevenue: percentChange(periodTotals.current.gross, periodTotals.previous.gross),
        platformFees: percentChange(
          periodTotals.current.gross * platformFeeRate,
          periodTotals.previous.gross * platformFeeRate
        ),
        netEarnings: percentChange(currentNet, previousNet),
        completedPayouts: percentChange(
          periodTotals.current.completed,
          periodTotals.previous.completed
        ),
      },
      feeRate: platformFeeRate,
      revenueSeries: hasAnyRevenueData ? revenueSeries : [],
      transactions,
    });
  } catch (error: any) {
    console.error("Error fetching vendor financial stats:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
