import { Pool as NeonPool } from "@neondatabase/serverless";
import { attachDatabasePool } from "@vercel/functions";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-serverless";
import {
  drizzle as drizzlePg,
  type NodePgDatabase,
} from "drizzle-orm/node-postgres";
import { Pool as PgPool } from "pg";
import * as schema from "./schema";

export type AppDatabase = NodePgDatabase<typeof schema>;

declare global {
  var __scantapPool: PgPool | NeonPool | undefined;
  var __scantapDb: AppDatabase | undefined;
}

function isNeonHost(connectionString: string): boolean {
  try {
    return new URL(connectionString).hostname.endsWith(".neon.tech");
  } catch {
    return false;
  }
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
  const poolConfig = {
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  };

  let pool: PgPool | NeonPool;
  let db: AppDatabase;
  if (isNeonHost(connectionString)) {
    pool =
      globalThis.__scantapPool instanceof NeonPool
        ? globalThis.__scantapPool
        : new NeonPool(poolConfig);
    // NeonDatabase shares the full PgDatabase query & transaction API with NodePgDatabase
    db = drizzleNeon(pool, { schema }) as unknown as AppDatabase;
  } else {
    pool =
      globalThis.__scantapPool instanceof PgPool
        ? globalThis.__scantapPool
        : new PgPool(poolConfig);
    db = drizzlePg(pool, { schema });
  }

  attachDatabasePool(pool);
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
