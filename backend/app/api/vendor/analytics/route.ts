import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth/authentication";
import { db } from "@/lib/db";

const UNPAID_ITEM_STATUSES = new Set(["REFUNDED", "RETURNED"]);

function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function monthKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}`;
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

    const [orders, productViewsAggregate] = await Promise.all([
      db.order.findMany({
        where: {
          deletedAt: null,
          orderItems: {
            some: { storeId },
          },
        },
        include: {
          orderItems: {
            where: { storeId },
            include: {
              product: { select: { id: true, name: true, categoryName: true } },
            },
          },
          customerProfile: { select: { userId: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      db.product.aggregate({
        where: { storeId, deletedAt: null },
        _sum: { views: true },
      }),
    ]);

    const totalOrders = orders.length;
    const cancelledOrRefundedOrders = orders.filter(
      (o) =>
        o.status === "CANCELLED" ||
        o.orderItems.some((item: any) => UNPAID_ITEM_STATUSES.has(item.status))
    ).length;
    const refundRate =
      totalOrders > 0 ? parseFloat(((cancelledOrRefundedOrders / totalOrders) * 100).toFixed(1)) : 0;

    const now = new Date();
    const days = Array.from({ length: 7 }, (_, index) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - index));
      return {
        key: dayKey(d),
        label: d.toLocaleDateString("en-US", { weekday: "short" }),
      };
    });
    const revenueDayMap = new Map(
      days.map((d) => [d.key, { revenue: 0, orderIds: new Set<string>() }])
    );

    const months = Array.from({ length: 6 }, (_, index) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
      return {
        key: monthKey(d),
        label: d.toLocaleDateString("en-US", { month: "short" }),
        start: d,
      };
    });
    const customerFirstOrder = new Map<string, Date>();
    const monthCustomerOrders = new Map<string, Map<string, number>>(
      months.map((m) => [m.key, new Map<string, number>()])
    );

    let totalRevenue = 0;
    let unitsSold = 0;
    let paidOrderCount = 0;
    const paidOrderIds = new Set<string>();
    const productSalesMap = new Map<
      string,
      { id: string; name: string; category: string; units: number; revenue: number }
    >();
    const categorySalesMap = new Map<string, { sales: number; orderIds: Set<string> }>();

    for (const order of orders) {
      const orderPaid = order.status !== "CANCELLED";
      const customerUserId = order.customerProfile?.userId;
      const orderDate = new Date(order.createdAt);

      if (orderPaid && customerUserId) {
        const existing = customerFirstOrder.get(customerUserId);
        if (!existing || orderDate < existing) customerFirstOrder.set(customerUserId, orderDate);
        const mk = monthKey(orderDate);
        const bucket = monthCustomerOrders.get(mk);
        if (bucket && orderDate >= months[0].start) {
          bucket.set(customerUserId, (bucket.get(customerUserId) || 0) + 1);
        }
      }

      let orderHasPaidItem = false;

      for (const item of order.orderItems) {
        const itemPaid = orderPaid && !UNPAID_ITEM_STATUSES.has(item.status);
        const product = item.product;

        if (itemPaid && product) {
          orderHasPaidItem = true;
          const itemRevenue = Number(item.price || 0) * item.quantity;
          totalRevenue += itemRevenue;
          unitsSold += item.quantity;

          const pid = product.id;
          const current = productSalesMap.get(pid) || {
            id: pid,
            name: product.name,
            category: product.categoryName || "Uncategorized",
            units: 0,
            revenue: 0,
          };
          current.units += item.quantity;
          current.revenue += itemRevenue;
          productSalesMap.set(pid, current);

          const category = product.categoryName || "Uncategorized";
          const categoryEntry = categorySalesMap.get(category) || {
            sales: 0,
            orderIds: new Set<string>(),
          };
          categoryEntry.sales += itemRevenue;
          categoryEntry.orderIds.add(order.id);
          categorySalesMap.set(category, categoryEntry);

          const dayBucket = revenueDayMap.get(dayKey(orderDate));
          if (dayBucket) {
            dayBucket.revenue += itemRevenue;
            dayBucket.orderIds.add(order.id);
          }
        }
      }

      if (orderHasPaidItem) {
        paidOrderCount += 1;
        paidOrderIds.add(order.id);
      }
    }

    const totalProductViews = productViewsAggregate._sum.views || 0;
    const avgOrderValue =
      paidOrderCount > 0 ? Number((totalRevenue / paidOrderCount).toFixed(2)) : 0;
    const conversionRate =
      totalProductViews > 0
        ? parseFloat(((paidOrderIds.size / totalProductViews) * 100).toFixed(1))
        : 0;

    const topProducts = Array.from(productSalesMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    const customerUserIds = orders
      .filter((o) => o.status !== "CANCELLED")
      .map((o) => o.customerProfile?.userId)
      .filter(Boolean) as string[];
    const customerCountsMap = new Map<string, number>();
    customerUserIds.forEach((cid) => {
      customerCountsMap.set(cid, (customerCountsMap.get(cid) || 0) + 1);
    });

    const returningCustomers = Array.from(customerCountsMap.values()).filter((cnt) => cnt > 1).length;
    const newCustomers = customerCountsMap.size - returningCustomers;

    const revenueSeries = days.map((d) => {
      const bucket = revenueDayMap.get(d.key)!;
      return {
        date: d.label,
        revenue: parseFloat(bucket.revenue.toFixed(2)),
        orders: bucket.orderIds.size,
      };
    });

    const salesByCategory = Array.from(categorySalesMap.entries())
      .map(([category, value]) => ({
        category,
        sales: parseFloat(value.sales.toFixed(2)),
        orders: value.orderIds.size,
      }))
      .sort((a, b) => b.sales - a.sales);

    const customerGrowth = months.map((month) => {
      let newCount = 0;
      let returningCount = 0;
      const bucket = monthCustomerOrders.get(month.key);
      if (bucket) {
        for (const customerId of bucket.keys()) {
          const firstOrder = customerFirstOrder.get(customerId);
          if (!firstOrder) continue;
          if (monthKey(firstOrder) === month.key) {
            newCount += 1;
          } else if (firstOrder < month.start) {
            returningCount += 1;
          }
        }
      }
      return { month: month.label, new: newCount, returning: returningCount };
    });

    return NextResponse.json({
      kpis: {
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        totalOrders,
        unitsSold,
        avgOrderValue,
        conversionRate,
        returningCustomers,
        newCustomers,
        refundRate,
      },
      topProducts,
      revenueSeries,
      salesByCategory,
      customerGrowth,
      // No traffic-source tracking model exists in the database yet.
      trafficChannels: [],
    });
  } catch (error: any) {
    console.error("Error fetching vendor analytics:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
