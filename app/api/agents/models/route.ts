/**
 * GET /api/agents/models?gender=male|female&n=14
 *
 * Demo-reliable feed source: returns a rotating batch of gender-matched model
 * composites straight from cf_composites. No fal, no OpenAI — just the real
 * model-wearing-product shots we already have. Each call shuffles, so repeated
 * runs surface a different set (and repeats to fill if the pool is small).
 *
 * Read-only.
 */

import { NextRequest, NextResponse } from "next/server";
import { getAtlasDb, COL } from "@/lib/agent/atlas";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const gender = searchParams.get("gender") === "female" ? "female" : "male";
  const n = Math.min(Math.max(Number(searchParams.get("n")) || 14, 1), 30);

  const db = await getAtlasDb();
  const docs = await db
    .collection(COL.composites)
    .find({ gender })
    .toArray();

  const urls = docs
    .map((d: any) => d.composited_image_url as string)
    .filter(Boolean);

  if (urls.length === 0) {
    return NextResponse.json({ error: `no ${gender} composites seeded` }, { status: 404 });
  }

  // Shuffle so each call shows a different batch.
  for (let i = urls.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [urls[i], urls[j]] = [urls[j], urls[i]];
  }

  // Take n, repeating from the front if the pool is smaller than n.
  const picked: string[] = [];
  for (let i = 0; i < n; i++) picked.push(urls[i % urls.length]);

  return NextResponse.json({
    gender,
    pool_size: urls.length,
    count: picked.length,
    items: picked.map((u) => ({ composite_image: u, gender })),
  });
}
