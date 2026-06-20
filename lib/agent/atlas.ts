/**
 * Connection to the hackathon Atlas test cluster (cluster007).
 *
 * This is SEPARATE from lib/mongodb.ts's getDb() (which points at the `comify`
 * prod-ish db). Everything for the personalized-feed feature — products,
 * composites, dummy users, generated feeds — lives in this one test cluster.
 *
 * Reads AND writes happen here. No Transify at runtime, no S3.
 *
 * Env:
 *   MONGODB_ATLAS_URI = mongodb+srv://test:<password>@cluster007.hevfffe.mongodb.net/
 *   MONGODB_ATLAS_DB  = optional db name (default "hackathon")
 */

import { MongoClient, Db } from "mongodb";

const URI = process.env.MONGODB_ATLAS_URI;
const DB_NAME = process.env.MONGODB_ATLAS_DB || "hackathon";

// Collection names — one place to change them.
export const COL = {
  products: "cf_products",
  composites: "cf_composites",
  users: "cf_users",
  feeds: "cf_feeds",
} as const;

// Cache the client across hot reloads / lambda invocations.
let cached = (globalThis as any).__cfAtlas as
  | { client: MongoClient; db: Db }
  | undefined;

export async function getAtlasDb(): Promise<Db> {
  if (!URI) throw new Error("MONGODB_ATLAS_URI env var not set");
  if (cached) return cached.db;

  // Fail fast (8s) instead of hanging ~30s on a bad URI / IP-allowlist miss.
  const client = new MongoClient(URI, { serverSelectionTimeoutMS: 8000 });
  await client.connect();
  const db = client.db(DB_NAME);
  cached = { client, db };
  (globalThis as any).__cfAtlas = cached;
  return db;
}
