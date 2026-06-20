/**
 * Seed the Atlas test cluster from the local JSON files.
 *
 *   data/products.json    -> cf_products   (replace with the 67-item export)
 *   data/composites.json  -> cf_composites (extracted from the gender xlsx)
 *   data/users.json       -> cf_users      (dummy personas)
 *
 * Idempotent: each collection is wiped + reinserted on every run.
 *
 * Run (reads .env.local automatically):
 *   npx tsx scripts/seed.ts
 */

import { readFileSync, existsSync } from "fs";
import { join } from "path";
import { MongoClient } from "mongodb";
import { buildProducts } from "../lib/agent/build-products";

// tsx does NOT auto-load .env.local — parse it ourselves so the script works
// with a plain `npx tsx scripts/seed.ts` (no inline env vars needed).
function loadEnvLocal() {
  const p = join(process.cwd(), ".env.local");
  if (!existsSync(p)) return;
  for (const line of readFileSync(p, "utf-8").split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq === -1) continue;
    const key = t.slice(0, eq).trim();
    let val = t.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = val;
  }
}
loadEnvLocal();

// Prefer the dedicated Atlas var; fall back to MONGODB_URI if that's where you
// put the cluster007 connection string.
const URI = process.env.MONGODB_ATLAS_URI || process.env.MONGODB_URI;
const DB_NAME = process.env.MONGODB_ATLAS_DB || "hackathon";

function load(name: string): any[] {
  const p = join(process.cwd(), "data", name);
  return JSON.parse(readFileSync(p, "utf-8"));
}

async function main() {
  if (!URI) {
    const present = Object.keys(process.env).filter((k) => /MONGO/i.test(k));
    throw new Error(
      "MONGODB_ATLAS_URI not set (and no MONGODB_URI fallback). " +
        `Mongo-ish keys found in .env.local: [${present.join(", ") || "none"}]. ` +
        "Add MONGODB_ATLAS_URI=mongodb+srv://test:PASS@cluster007.hevfffe.mongodb.net/ to .env.local",
    );
  }
  console.log(`connecting to ${URI.replace(/:[^:@/]+@/, ":****@")} (db: ${DB_NAME})`);

  const realProducts = load("products.json");
  const composites = load("composites.json");
  const users = load("users.json");

  // Build the product set FROM the composites so every photo has a product.
  // Real catalog metadata is merged in wherever a sku matches.
  const products = buildProducts(composites as any, realProducts);

  const client = new MongoClient(URI);
  await client.connect();
  const db = client.db(DB_NAME);

  const plan: Array<[string, any[]]> = [
    ["cf_products", products],
    ["cf_composites", composites],
    ["cf_users", users],
  ];

  for (const [col, docs] of plan) {
    await db.collection(col).deleteMany({});
    if (docs.length) await db.collection(col).insertMany(docs);
    console.log(`seeded ${col}: ${docs.length} docs`);
  }

  // Helpful indexes
  await db.collection("cf_products").createIndex({ sku: 1 });
  await db.collection("cf_composites").createIndex({ item_id: 1, gender: 1 });
  await db.collection("cf_users").createIndex({ user_id: 1 }, { unique: true });
  await db.collection("cf_feeds").createIndex({ persona_key: 1, generated_at: -1 });

  // Coverage report
  const stubs = products.filter((p: any) => p.is_stub).length;
  const real = products.length - stubs;
  console.log(
    `\nproducts built from ${composites.length} composites: ${products.length} total ` +
      `(${real} with real metadata, ${stubs} stubs). Every product has a composite.`,
  );

  await client.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
