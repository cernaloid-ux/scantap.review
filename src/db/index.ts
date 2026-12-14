import { attachDatabasePool } from "@vercel/functions";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export type AppDatabase = NodePgDatabase<typeof schema>;

declare global {
  var __scantapPool: Pool | undefined;
  var __scantapDb: AppDatabase | undefined;
}

function resolveConnectionString(): string {
  const url =
    process.env.DATABASE_URL_POOLED ??
    process.env.DATABASE_URL ??
    process.env.POSTGRES_PRISMA_URL ??
    process.env.POSTGRES_URL;

  if (!url) {
    throw new Error(
      "Database connection string is not configured. Set DATABASE_URL (or DATABASE_URL_POOLED) in your environment."
    );
  }
  return url;
}

export function getDb(): AppDatabase {
  if (globalThis.__scantapDb) {
    return globalThis.__scantapDb;
  }

  const connectionString = resolveConnectionString();
  const pool =
    globalThis.__scantapPool ??
    new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });

  attachDatabasePool(pool);

  const db = drizzle(pool, { schema });

  if (process.env.NODE_ENV !== "production") {
    globalThis.__scantapPool = pool;
  }
  globalThis.__scantapDb = db;

  return db;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(
    process.env.DATABASE_URL_POOLED ??
      process.env.DATABASE_URL ??
      process.env.POSTGRES_PRISMA_URL ??
      process.env.POSTGRES_URL
  );
}
