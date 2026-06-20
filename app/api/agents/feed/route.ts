/**
 * GET /api/agents/feed?user_id=...   (or ?persona_key=...)
 *
 * Read endpoint for the frontend. Returns the most recently generated feed
 * for a user's persona (or a persona directly). Read-only.
 */

import { NextRequest, NextResponse } from "next/server";
import { getAtlasDb, COL } from "@/lib/agent/atlas";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("user_id");
  let personaKey = searchParams.get("persona_key");

  const db = await getAtlasDb();

  if (userId) {
    const user = await db.collection(COL.users).findOne({ user_id: userId });
    if (!user) {
      return NextResponse.json({ error: `user '${userId}' not found` }, { status: 404 });
    }
    personaKey = user.persona_key;
  }

  if (!personaKey) {
    return NextResponse.json(
      { error: "Provide user_id or persona_key" },
      { status: 400 },
    );
  }

  const feed = await db
    .collection(COL.feeds)
    .find({ persona_key: personaKey })
    .sort({ generated_at: -1 })
    .limit(1)
    .next();

  if (!feed) {
    return NextResponse.json(
      { error: `No feed generated yet for persona '${personaKey}'. Call POST /api/agents/generate-feed first.` },
      { status: 404 },
    );
  }

  return NextResponse.json({ ...feed, _id: String(feed._id) });
}
