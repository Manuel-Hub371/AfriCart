// Prepare a production database so `prisma migrate deploy` can always succeed.
//
// Why this exists:
//   Prisma refuses to apply any migration while a previously failed migration
//   record exists in `_prisma_migrations` (P3009). The failed migration is often
//   an OLD name (e.g. a timestamped `*_init` that was later renamed to `0_init`),
//   so a hard-coded `migrate resolve --rolled-back 0_init` self-heal does not
//   match and the deploy fails with P3012.
//
//   Additionally, this project's production database was originally created with
//   `prisma db push`, so its objects already exist even though the matching
//   migrations were never recorded. Running those non-idempotent migrations
//   (plain `CREATE TABLE`) against it would fail with "already exists".
//
// What it does (idempotent, read mostly, no schema/data changes):
//   1. Rolls back EVERY failed migration recorded in `_prisma_migrations`,
//      whatever its name.
//   2. Baselines (marks as applied) any not-yet-recorded migration whose first
//      created table already exists in the database — i.e. the schema was
//      created out-of-band via `db push`. Migrations whose tables are missing are
//      left for `migrate deploy` to apply normally.
//
// Safe to run on every deploy. On a fresh/empty database it is a no-op and
// `migrate deploy` creates everything from scratch.

import { PrismaClient } from "@prisma/client";
import { execSync } from "node:child_process";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";

const log = (msg, extra) =>
  console.log(`[prepare-migrations] ${msg}${extra ? ` ${JSON.stringify(extra)}` : ""}`);

function runResolve(flag, name) {
  try {
    execSync(`npx prisma migrate resolve ${flag} "${name}"`, { stdio: "inherit" });
    return true;
  } catch (err) {
    log(`could not resolve ${name} (${flag}) — continuing`, {
      error: err instanceof Error ? err.message : String(err),
    });
    return false;
  }
}

async function main() {
  if (!process.env.DATABASE_URL) {
    log("DATABASE_URL not set — skipping migration prep");
    return;
  }

  const prisma = new PrismaClient();

  try {
    const table = await prisma.$queryRawUnsafe(
      `SELECT to_regclass('public."_prisma_migrations"')::text AS t`
    );
    const hasMigrationsTable = Boolean(table[0]?.t);

    let rows = [];
    if (hasMigrationsTable) {
      rows = await prisma.$queryRawUnsafe(
        `SELECT migration_name, finished_at, rolled_back_at FROM "_prisma_migrations"`
      );

      // 1. Roll back every failed migration, regardless of its name.
      const failed = rows.filter((r) => !r.finished_at && !r.rolled_back_at);
      for (const row of failed) {
        log(`rolling back failed migration: ${row.migration_name}`);
        runResolve("--rolled-back", row.migration_name);
      }
    } else {
      log("no _prisma_migrations table yet — checking for a pre-existing schema to baseline");
    }

    // 2. Baseline already-present migrations that were never recorded.
    const applied = new Set(
      rows
        .filter((r) => r.finished_at && !r.rolled_back_at)
        .map((r) => r.migration_name)
    );

    const dir = path.join(process.cwd(), "prisma", "migrations");
    if (!existsSync(dir)) return;

    const migrations = readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name);

    for (const name of migrations) {
      if (applied.has(name)) continue;

      const sqlPath = path.join(dir, name, "migration.sql");
      if (!existsSync(sqlPath)) continue;

      const sql = readFileSync(sqlPath, "utf8");
      const firstTable = sql.match(/CREATE TABLE "([^"]+)"/)?.[1];
      if (!firstTable) continue;

      const exists = await prisma.$queryRawUnsafe(
        `SELECT to_regclass('public."${firstTable.replace(/"/g, '""')}"')::text AS t`
      );

      if (exists[0]?.t) {
        log(`baselining already-present migration as applied: ${name}`, {
          table: firstTable,
        });
        runResolve("--applied", name);
      } else {
        log(`leaving ${name} for \`migrate deploy\``, { missingTable: firstTable });
      }
    }

    log("prepare complete — `migrate deploy` can now run");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error("[prepare-migrations] fatal:", err);
  process.exitCode = 1;
});
