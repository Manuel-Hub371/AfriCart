// Server lifecycle hooks (Next.js App Router).
// - register(): runs once when the server starts. Installs graceful shutdown
//   so SIGTERM/SIGINT disconnect Prisma cleanly before exit.
// - onRequestError(): production-safe error logging (no sensitive fields).

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { logger } = await import("@/lib/logger");
    const { db } = await import("@/lib/db");

    const shutdown = (signal: string) => {
      logger.info(`Received ${signal}, disconnecting database and shutting down`);
      db.$disconnect()
        .catch((err: unknown) =>
          logger.warn("Failed to disconnect database during shutdown", {
            error: err instanceof Error ? err.message : String(err),
          }),
        )
        .finally(() => process.exit(0));
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));

    // Marketplace self-heal: if the database has no publicly visible store yet
    // (e.g. a fresh or legacy-empty production DB), seed the demo vendor + store
    // + products so the live discovery pages never render an empty catalog. This
    // is additive/idempotent and never touches existing records. Runs on EVERY
    // server start, so an empty marketplace repairs itself after any redeploy or
    // restart — independent of the build-time db:seed step.
    //
    // Gated by SEED_DEMO_DATA. Fail closed in production: the demo bootstrap
    // only runs there when SEED_DEMO_DATA is explicitly "true". In every other
    // environment it runs unless explicitly "false". This prevents a production
    // database from being silently seeded with a demo vendor on a cold start.
    // Demo fixtures are strictly development/test-only and opt-in. Production
    // never seeds demo vendors/stores/products, even if SEED_DEMO_DATA is set.
    const seedDemo = (process.env.SEED_DEMO_DATA || "").trim().toLowerCase();
    const isProduction = process.env.NODE_ENV === "production";
    const demoAllowed = !isProduction && seedDemo === "true";
    if (demoAllowed) {
      try {
        const { ensureDemoMarketplaceIfEmpty } = await import("@/lib/db/marketplace-bootstrap");
        const result = await ensureDemoMarketplaceIfEmpty(db);
        if (result.seeded) {
          logger.info("Marketplace bootstrap: seeded demo marketplace (database had no public stores).");
        }
      } catch (bootstrapErr) {
        logger.warn("Marketplace bootstrap skipped (non-fatal)", {
          error: bootstrapErr instanceof Error ? bootstrapErr.message : String(bootstrapErr),
        });
      }
    }
  }
}

export async function onRequestError(error: unknown, request: Request, context?: any) {
  const { logger } = await import("@/lib/logger");
  const method = request?.method || context?.request?.method || "unknown";
  const path = context?.request?.path || request?.url || "unknown";
  logger.error("request error", {
    method,
    path,
    message: error instanceof Error ? error.message : String(error),
  });
}