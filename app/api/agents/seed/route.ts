/**
 * POST /api/agents/seed
 *
 * One-shot seeder so you can populate Atlas without a terminal (handy on a
 * hosted deploy). Loads data/*.json into the Atlas test cluster, wiping each
 * collection first. Same logic as scripts/seed.ts.
 *
 * Guard: only runs when ALLOW_SEED=true (so it can't be hit accidentally in
 * a real environment).
 */

import { NextResponse } from "next/server";
import { readFileSync } from "fs";
import { join } from "path";
import { getAtlasDb, COL } from "@/lib/agent/atlas";
import { buildProducts } from "@/lib/agent/build-products";

export const dynamic = "force-dynamic";

function load(name: string): any[] {
  return JSON.parse(readFileSync(join(process.cwd(), "data", name), "utf-8"));
}

export async function POST() {
  if (process.env.ALLOW_SEED !== "true") {
    return NextResponse.json(
      { error: "Seeding disabled. Set ALLOW_SEED=true to enable." },
      { status: 403 },
    );
  }

  const realProducts = load("products.json");
  const composites = load("composites.json");
  const users = load("users.json");
  const products = buildProducts(composites as any, realProducts);

  const db = await getAtlasDb();

  const plan: Array<[string, any[]]> = [
    [COL.products, products],
    [COL.composites, composites],
    [COL.users, users],
  ];
  const counts: Record<string, number> = {};
  for (const [col, docs] of plan) {
    await db.collection(col).deleteMany({});
    if (docs.length) await db.collection(col).insertMany(docs);
    counts[col] = docs.length;
  }

  await db.collection(COL.products).createIndex({ sku: 1 });
  await db.collection(COL.composites).createIndex({ item_id: 1, gender: 1 });
  await db.collection(COL.users).createIndex({ user_id: 1 }, { unique: true });
  await db.collection(COL.feeds).createIndex({ persona_key: 1, generated_at: -1 });

  const stubs = products.filter((p: any) => p.is_stub).length;

  return NextResponse.json({
    seeded: counts,
    products_detail: `${products.length} products (${products.length - stubs} real, ${stubs} stubs) — every product has a composite`,
  });
}
