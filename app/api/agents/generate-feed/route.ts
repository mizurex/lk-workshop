/**
 * POST /api/agents/generate-feed
 *
 * ADMIN action (triggered from /feed-demo). Builds the feed for a persona and
 * SAVES it to cf_feeds. The storefront only READS this (GET /api/agents/feed),
 * so clicking Generate here is what refreshes the homepage.
 *
 * Demo-reliable: picks a fresh RANDOM batch of gender-matched model composites
 * (the real model-wearing-product shots we already have). No fal, no OpenAI.
 *
 * Body: { persona_key, num? }
 */

import { NextRequest, NextResponse } from "next/server";
import { getAtlasDb, COL } from "@/lib/agent/atlas";
import { getPersona, Persona } from "@/lib/agent/personas";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: { persona_key?: string; num?: number };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const persona: Persona | undefined = body.persona_key ? getPersona(body.persona_key) : undefined;
  if (!persona) {
    return NextResponse.json(
      { error: "Provide a valid persona_key (genz_male|genz_female|millennial_male|millennial_female)" },
      { status: 400 },
    );
  }
  const num = Math.min(Math.max(body.num ?? 14, 1), 30);

  let db;
  try {
    db = await getAtlasDb();
  } catch (e) {
    return NextResponse.json({ error: `Atlas connect failed: ${(e as Error).message}` }, { status: 500 });
  }

  // Gender-matched model composites
  const docs = await db.collection(COL.composites).find({ gender: persona.gender }).toArray();
  const urls = docs.map((d: any) => d.composited_image_url as string).filter(Boolean);
  if (urls.length === 0) {
    return NextResponse.json({ error: `No ${persona.gender} composites seeded` }, { status: 404 });
  }

  // Shuffle → fresh batch every Generate click
  for (let i = urls.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [urls[i], urls[j]] = [urls[j], urls[i]];
  }
  const picked: string[] = [];
  for (let i = 0; i < num; i++) picked.push(urls[i % urls.length]);

  const items = picked.map((u) => ({ composite_image: u, gender: persona.gender }));

  const feedDoc = {
    persona_key: persona.key,
    gender: persona.gender,
    age_group: persona.age_group,
    item_count: items.length,
    items,
    generated_at: new Date().toISOString(),
  };

  // Wipe any older feed for this persona (incl. stale fal/prompt feeds) so the
  // storefront only ever reads this fresh one.
  await db.collection(COL.feeds).deleteMany({ persona_key: persona.key });
  const ins = await db.collection(COL.feeds).insertOne(feedDoc);
  return NextResponse.json({ feed_id: String(ins.insertedId), ...feedDoc });
}
