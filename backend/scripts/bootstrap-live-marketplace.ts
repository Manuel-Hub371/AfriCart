// One-time live-marketplace bootstrap (opt-in via BOOTSTRAP_LIVE_MARKETPLACE=true):
//   1. Removes ONLY the seeded demo marketplace (store slug africart-demo-store,
//      its products, and the demo@africart.com vendor+customer user) in FK-safe
//      order. Keeps base reference data (roles, official store categories) and
//      ALL real user/vendor data untouched.
//   2. Approves all pending vendor applications (status PENDING_APPROVAL ->
//      ACTIVE + isPublic) so real stores become visible on the live pages.
//
// Idempotent & safe to run more than once.

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function removeDemoMarketplace(): Promise<void> {
  const demoEmail = "demo@africart.com";
  const demoSlug = "africart-demo-store";

  const demoUser = await prisma.user.findUnique({ where: { email: demoEmail } });
  const demoStore = await prisma.store.findUnique({ where: { slug: demoSlug } });

  if (demoStore) {
    const productIds = (
      await prisma.product.findMany({ where: { storeId: demoStore.id }, select: { id: true } })
    ).map((p) => p.id);

    if (productIds.length > 0) {
      const orderIds = [
        ...new Set(
          (await prisma.orderItem.findMany({ where: { productId: { in: productIds } }, select: { orderId: true } })).map(
            (i) => i.orderId,
          ),
        ),
      ];
      await prisma.orderItem.deleteMany({ where: { productId: { in: productIds } } });
      if (orderIds.length > 0) await prisma.order.deleteMany({ where: { id: { in: orderIds } } });
      await prisma.product.deleteMany({ where: { id: { in: productIds } } });
    }

    await prisma.store.delete({ where: { id: demoStore.id } });
    console.log(`[bootstrap] removed demo store (+${productIds.length} products)`);
  }

  if (demoUser) {
    await prisma.userRole.deleteMany({ where: { userId: demoUser.id } });
    await prisma.customerProfile.deleteMany({ where: { userId: demoUser.id } });
    const vendorProfileIds = (
      await prisma.vendorProfile.findMany({ where: { userId: demoUser.id }, select: { id: true } })
    ).map((v) => v.id);
    if (vendorProfileIds.length > 0) {
      await prisma.store.deleteMany({ where: { vendorProfileId: { in: vendorProfileIds } } });
      await prisma.vendorProfile.deleteMany({ where: { id: { in: vendorProfileIds } } });
    }
    await prisma.user.delete({ where: { id: demoUser.id } });
    console.log("[bootstrap] removed demo user (demo@africart.com)");
  }

  if (!demoUser && !demoStore) {
    console.log("[bootstrap] no demo marketplace found — nothing to remove");
  }
}

async function approvePendingStores(): Promise<void> {
  const res = await prisma.store.updateMany({
    where: { status: "PENDING_APPROVAL", deletedAt: null },
    data: { status: "ACTIVE", isPublic: true },
  });
  console.log(`[bootstrap] approved ${res.count} pending store(s) -> ACTIVE + public`);
}

async function main() {
  await removeDemoMarketplace();
  await approvePendingStores();
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error("[bootstrap] failed:", e);
    return prisma.$disconnect().finally(() => process.exit(1));
  });