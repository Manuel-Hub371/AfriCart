import { db } from "@/lib/db";
import { resolveCampaignPricing, extractCampaigns } from "@/lib/campaign-pricing";
import { findCoupon, calculateCouponDiscount } from "@/lib/constants/coupons";
import { CreateOrderInput, UpdateOrderStatusInput } from "./dto";

export class OrderRepository {
  /**
   * Fetch all orders for a customer profile
   */
  async findCustomerOrders(customerProfileId: string) {
    return db.order.findMany({
      where: { customerProfileId, deletedAt: null },
      include: {
        orderItems: {
          include: {
            product: true,
            store: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Fetch a single order by ID for a customer profile
   */
  async findCustomerOrderById(customerProfileId: string, orderId: string) {
    return db.order.findFirst({
      where: { id: orderId, customerProfileId, deletedAt: null },
      include: {
        orderItems: {
          include: {
            product: true,
            store: true,
          },
        },
      },
    });
  }

  /**
   * Process checkout from active cart in an atomic transaction:
   * 1. Fetch cart items WITH campaign data
   * 2. Resolve effective (campaign-adjusted) price per item
   * 3. Create Order & OrderItems at effective prices
   * 4. Record campaign snapshot (originalPrice, discountAmount, campaignId, campaignName)
   * 5. Update stock levels
   * 6. Clear cart items
   * 7. Increment campaign stats (salesCount, revenueGenerated, usedCount) outside the tx
   */
  async createOrderFromCart(customerProfileId: string, input: CreateOrderInput) {
    // 1. Check for duplicate order submission within the last 5 seconds
    const recentDuplicate = await db.order.findFirst({
      where: {
        customerProfileId,
        createdAt: { gte: new Date(Date.now() - 5000) },
        deletedAt: null,
      },
      include: {
        orderItems: {
          include: {
            product: true,
            store: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    if (recentDuplicate) {
      return recentDuplicate;
    }

    // 2. Get active cart items WITH their campaigns
    const cartItems = await db.cartItem.findMany({
      where: { customerProfileId },
      include: {
        product: {
          include: {
            store: true,
            campaignProducts: {
              include: { campaign: true },
            },
          },
        },
      },
    });

    if (!cartItems || cartItems.length === 0) {
      throw { code: "EMPTY_CART", message: "Cart is empty", status: 400 };
    }

    // 3. Check product availability & variant stock
    for (const item of cartItems) {
      if (!item.product || item.product.deletedAt !== null || ["ARCHIVED", "HIDDEN"].includes(item.product.status)) {
        throw {
          code: "PRODUCT_UNAVAILABLE",
          message: `Product "${item.product?.name || "Item"}" is no longer available in the marketplace. Please update your cart.`,
          status: 400,
        };
      }

      if (item.product.stock < item.quantity) {
        throw {
          code: "INSUFFICIENT_STOCK",
          message: `Insufficient stock for product "${item.product.name}". Available: ${item.product.stock}`,
          status: 400,
        };
      }

      if ((item as any).variantId) {
        const variant = await db.productVariant.findUnique({
          where: { id: (item as any).variantId },
        });
        if (!variant || variant.stock < item.quantity) {
          throw {
            code: "INSUFFICIENT_VARIANT_STOCK",
            message: `Selected variant for "${item.product.name}" is out of stock or no longer available.`,
            status: 400,
          };
        }
      }
    }

    // 4. Resolve campaign pricing for every item (same scope rules as catalog display)
    const pricedItems = cartItems.map((item) => {
      const campaigns = extractCampaigns((item.product as any).campaignProducts || []);
      const productMeta = {
        id: item.product.id,
        categoryName: item.product.categoryName,
        brand: item.product.brand,
        storeId: item.product.storeId,
      };
      const pricing = resolveCampaignPricing(item.product.price, campaigns, productMeta);
      return { item, pricing };
    });

    // 5. Calculate total using campaign-adjusted prices
    const totalAmount = pricedItems.reduce(
      (sum, { item, pricing }) => sum + pricing.effectivePrice * item.quantity,
      0
    );

    // 5b. Apply a validated coupon before persisting the order. The position is
    // recomputed server-side so the browser can never claim a bigger discount.
    const coupon = findCoupon(input.couponCode);
    let discountAmount = calculateCouponDiscount(coupon, totalAmount);
    discountAmount = Math.round(discountAmount * 100) / 100;

    // 5a. Resolve selected shipping policies against the database; never invent a fee.
    const storeSubtotals = new Map<string, number>();
    for (const { item, pricing } of pricedItems) {
      const storeId = item.product.storeId;
      storeSubtotals.set(storeId, (storeSubtotals.get(storeId) || 0) + pricing.effectivePrice * item.quantity);
    }

    const selections = input.shippingSelections || [];
    const shippingSelections: Array<{ storeId: string; policyId: string; name: string; shippingCost: number }> = [];
    let shippingAmount = 0;

    for (const [storeId, storeSubtotal] of storeSubtotals.entries()) {
      const selection = selections.find((s) => s.storeId === storeId);
      if (!selection) {
        throw {
          code: "SHIPPING_METHOD_REQUIRED",
          message: "Please select an available shipping method for every store in your cart.",
          status: 400,
        };
      }

      const policy = await db.shippingPolicy.findFirst({
        where: { id: selection.policyId, storeId, isActive: true, deletedAt: null },
        select: { id: true, name: true, shippingCost: true, freeShippingThreshold: true },
      });

      if (!policy) {
        throw {
          code: "SHIPPING_METHOD_UNAVAILABLE",
          message: "The selected shipping method is no longer available. Please refresh checkout and choose again.",
          status: 400,
        };
      }

      const freeShipping =
        policy.freeShippingThreshold != null && storeSubtotal >= Number(policy.freeShippingThreshold);
      const cost = freeShipping ? 0 : Number(policy.shippingCost || 0);
      shippingAmount += cost;
      shippingSelections.push({
        storeId,
        policyId: policy.id,
        name: policy.name,
        shippingCost: cost,
      });
    }
    shippingAmount = Math.round(shippingAmount * 100) / 100;

    // 5a-bis. Validate payment method ownership when a saved method is referenced.
    let resolvedPaymentMethod = input.paymentMethod;
    let paymentMethodId: string | null = null;
    if (input.paymentMethodId) {
      const savedMethod = await db.paymentMethod.findFirst({
        where: { id: input.paymentMethodId, customerProfileId, deletedAt: null },
        select: { id: true, provider: true },
      });
      if (!savedMethod) {
        throw {
          code: "PAYMENT_METHOD_NOT_FOUND",
          message: "The selected payment method is no longer available.",
          status: 400,
        };
      }
      paymentMethodId = savedMethod.id;
      resolvedPaymentMethod = savedMethod.provider || resolvedPaymentMethod;
    }

    const payableTotal = Math.max(
      0,
      Math.round((totalAmount - discountAmount + shippingAmount) * 100) / 100
    );

    // 5. Run atomic transaction
    const order = await db.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          customerProfileId,
          totalAmount: payableTotal,
          couponCode: coupon?.code ?? null,
          discountAmount,
          shippingAmount,
          shippingSelections: shippingSelections as any,
          shippingAddress: input.shippingAddress as any,
          paymentMethod: resolvedPaymentMethod,
          paymentMethodId,
          // SIMULATED PAYMENT: no gateway is called yet (MoMo/card integration is a
          // documented Phase 11 blocker). Orders are marked PAID for development;
          // do NOT treat as real money flow in production.
          paymentStatus: "PAID",
          status: "PROCESSING",
          orderItems: {
            create: pricedItems.map(({ item, pricing }) => ({
              productId: item.productId,
              variantId: (item as any).variantId || null,
              quantity: item.quantity,
              // Effective (campaign-discounted) price
              price: pricing.effectivePrice,
              // Historical snapshot fields
              originalPrice: pricing.originalPrice,
              discountAmount: pricing.amountSaved,
              campaignId: pricing.campaignId,
              campaignName: pricing.campaignName,
              storeId: item.product.storeId,
              status: "PROCESSING",
              isInventoryRestored: false,
            })),
          },
        },
        include: {
          orderItems: {
            include: {
              product: true,
              store: true,
            },
          },
        },
      });

      // Update product & variant stock and status
      for (const { item } of pricedItems) {
        const newStock = item.product.stock - item.quantity;
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: newStock,
            status: newStock <= 0 ? "OUT_OF_STOCK" : item.product.status,
            soldCount: { increment: item.quantity },
          },
        });

        // Synchronize variant stock if variantId exists
        const variantId = (item as any).variantId;
        if (variantId) {
          const variant = await tx.productVariant.findUnique({ where: { id: variantId } });
          if (variant) {
            const newVarStock = Math.max(0, variant.stock - item.quantity);
            await tx.productVariant.update({
              where: { id: variantId },
              data: { stock: newVarStock },
            });
          }
        }
      }

      // Clear customer's cart
      await tx.cartItem.deleteMany({ where: { customerProfileId } });

      return created;
    });

    // 6. Queue non-blocking background Best Seller score recalculation & increment campaign stats
    const { queueProductBestSellerRecalculation } = await import("@/modules/catalog/best-seller-calculator");

    for (const { item } of pricedItems) {
      queueProductBestSellerRecalculation(item.productId);
    }

    const campaignStatMap = new Map<string, { qty: number; revenue: number }>();
    for (const { item, pricing } of pricedItems) {
      if (pricing.campaignId) {
        const prev = campaignStatMap.get(pricing.campaignId) || { qty: 0, revenue: 0 };
        campaignStatMap.set(pricing.campaignId, {
          qty: prev.qty + item.quantity,
          revenue: prev.revenue + pricing.effectivePrice * item.quantity,
        });
      }
    }

    for (const [campaignId, { qty, revenue }] of campaignStatMap) {
      db.marketingCampaign
        .update({
          where: { id: campaignId },
          data: {
            salesCount: { increment: qty },
            revenueGenerated: { increment: revenue },
            usedCount: { increment: 1 },
          },
        })
        .catch(() => {/* non-fatal — stats are informational */});
    }

    return order;
  }

  /**
   * Find orders that contain products from vendor's store
   */
  async findVendorOrders(storeId: string) {
    return db.order.findMany({
      where: {
        deletedAt: null,
        orderItems: {
          some: { storeId },
        },
      },
      include: {
        customerProfile: {
          include: {
            user: true,
          },
        },
        orderItems: {
          where: { storeId },
          include: {
            product: true,
            store: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Update order status with store ownership check
   */
  async updateVendorOrderStatus(storeId: string, orderId: string, status: UpdateOrderStatusInput["status"]) {
    // 1. Verify vendor owns order items in this order
    const vendorItems = await db.orderItem.findMany({
      where: { orderId, storeId },
      include: { product: true },
    });

    if (vendorItems.length === 0) {
      throw { code: "ORDER_NOT_FOUND", message: "Order not found for this store", status: 404 };
    }

    const targetStatus = String(status);
    const isNowCancelledOrRefunded = targetStatus === "CANCELLED" || targetStatus === "REFUNDED" || targetStatus === "RETURNED";

    // 2. Update ONLY this vendor's order items
    await db.orderItem.updateMany({
      where: { orderId, storeId },
      data: { status: targetStatus },
    });

    // 3. Idempotent inventory & variant stock restoration if items are cancelled/refunded
    if (isNowCancelledOrRefunded) {
      const { queueProductBestSellerRecalculation } = await import("@/modules/catalog/best-seller-calculator");

      const itemsToRestore = vendorItems.filter((i) => !i.isInventoryRestored);

      for (const item of itemsToRestore) {
        const prod = await db.product.findUnique({
          where: { id: item.productId },
          select: { id: true, stock: true, soldCount: true, status: true },
        });

        if (prod) {
          const newSoldCount = Math.max(0, (prod.soldCount || 0) - item.quantity);
          const newStock = (prod.stock || 0) + item.quantity;
          const newStatus = prod.status === "OUT_OF_STOCK" && newStock > 0 ? "ACTIVE" : prod.status;

          await db.product.update({
            where: { id: item.productId },
            data: {
              soldCount: newSoldCount,
              stock: newStock,
              status: newStatus,
            },
          });

          // Restore variant stock if variantId is present
          if (item.variantId) {
            const variant = await db.productVariant.findUnique({ where: { id: item.variantId } });
            if (variant) {
              await db.productVariant.update({
                where: { id: item.variantId },
                data: { stock: variant.stock + item.quantity },
              });
            }
          }

          // Mark item inventory as restored so retries are idempotent
          await db.orderItem.update({
            where: { id: item.id },
            data: { isInventoryRestored: true },
          });

          queueProductBestSellerRecalculation(item.productId);
        }
      }
    }

    // 4. Calculate aggregate Order status across ALL vendor items in the order
    const allOrderItems = await db.orderItem.findMany({
      where: { orderId },
      select: { status: true },
    });

    const itemStatuses = allOrderItems.map((i) => i.status);
    let aggregateOrderStatus = "PROCESSING";

    if (itemStatuses.every((s) => s === "CANCELLED" || s === "REFUNDED")) {
      aggregateOrderStatus = "CANCELLED";
    } else if (itemStatuses.every((s) => s === "DELIVERED")) {
      aggregateOrderStatus = "DELIVERED";
    } else if (itemStatuses.every((s) => s === "SHIPPED" || s === "DELIVERED")) {
      aggregateOrderStatus = "SHIPPED";
    }

    const updatedOrder = await db.order.update({
      where: { id: orderId },
      data: { status: aggregateOrderStatus },
      include: {
        orderItems: {
          include: {
            product: true,
            store: true,
          },
        },
      },
    });

    return updatedOrder;
  }
}

export const orderRepository = new OrderRepository();
