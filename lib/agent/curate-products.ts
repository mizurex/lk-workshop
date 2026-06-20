/**
 * Agent 1 — Curator.
 *
 * Input: persona + optional campaign theme.
 * Pool:  products that (a) match the persona's eligible gender and
 *        (b) have at least one gender-matched composite to show.
 * Rank:  pre-sort by recency (launched_date) + popularity (21DayPurchase),
 *        then let an OpenAI text LLM pick the best N for the campaign + persona.
 *
 * No images sent here — pure metadata reasoning, so it's fast + cheap.
 */

import { Persona, eligibleProductGenders } from "./personas";

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

export type ProductDoc = {
  sku: string;
  name?: string;
  short_description?: string;
  gender?: string;
  category?: string;
  frame_shape?: string;
  frame_color?: string;
  fashion_ability?: string;
  styles?: string;
  collection?: string;
  price?: number;
  rating?: number;
  isBestSeller?: boolean;
  "21DayPurchase"?: number;
  launched_date?: number | null;
  image?: string;
  imageHigherRes?: string;
  custom_image_url?: string;
};

export type CuratedProduct = {
  product: ProductDoc;
  reason: string;
  rank_score: number;
};

const SYSTEM_PROMPT = `You are a merchandising agent building a personalized eyewear feed.
Given a persona, an optional campaign theme, and a list of candidate products (with tags),
pick the products that best fit this persona + campaign. Prefer on-theme, on-vibe items.

Return ONLY JSON (no markdown):
{ "picks": [ { "sku": "<sku>", "score": <0.0-1.0>, "reason": "<short why>" } ] }
Order picks best-first. Pick exactly the number requested.`;

/** Heuristic pre-rank so the LLM sees the strongest candidates first. */
function preRank(products: ProductDoc[]): ProductDoc[] {
  const maxPop =
    Math.max(1, ...products.map((p) => Number(p["21DayPurchase"] || 0)));
  const maxLaunch =
    Math.max(1, ...products.map((p) => Number(p.launched_date || 0)));
  const score = (p: ProductDoc) => {
    const pop = Number(p["21DayPurchase"] || 0) / maxPop;
    const recency = Number(p.launched_date || 0) / maxLaunch;
    const best = p.isBestSeller ? 0.15 : 0;
    return 0.5 * recency + 0.4 * pop + best;
  };
  return [...products].sort((a, b) => score(b) - score(a));
}

export async function curateProducts(args: {
  persona: Persona;
  campaign: string;
  candidates: ProductDoc[];
  num: number;
  apiKey: string;
  model?: string;
}): Promise<CuratedProduct[]> {
  const model = args.model || "gpt-4o-mini";
  const eligible = eligibleProductGenders(args.persona);

  const pool = preRank(
    args.candidates.filter(
      (p) => !p.gender || eligible.includes(String(p.gender)),
    ),
  ).slice(0, 40); // cap context

  if (pool.length === 0) return [];

  const slim = pool.map((p) => ({
    sku: p.sku,
    name: p.name || p.short_description,
    gender: p.gender,
    frame_shape: p.frame_shape,
    frame_color: p.frame_color,
    fashion_ability: p.fashion_ability,
    styles: p.styles,
    collection: p.collection,
    price: p.price,
    bestseller: p.isBestSeller,
    popularity: p["21DayPurchase"],
  }));

  const userText = JSON.stringify({
    persona: {
      gender: args.persona.gender,
      age_group: args.persona.age_group,
      vibe: args.persona.vibe_hint,
    },
    campaign: args.campaign || "(no specific theme — pick generally appealing items)",
    num_to_pick: args.num,
    candidates: slim,
  });

  // Hard 30s ceiling so a hung OpenAI call can't stall the whole request.
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 30_000);
  let res: Response;
  try {
    res = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${args.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userText },
        ],
        max_tokens: 600,
        temperature: 0.4,
        response_format: { type: "json_object" },
      }),
      signal: ac.signal,
    });
  } catch (e) {
    if ((e as Error).name === "AbortError") {
      throw new Error("OpenAI curate timed out after 30s");
    }
    throw new Error(`OpenAI curate fetch failed: ${(e as Error).message}`);
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    throw new Error(`OpenAI curate ${res.status}: ${(await res.text()).slice(0, 500)}`);
  }

  const data = await res.json();
  const content: string = data?.choices?.[0]?.message?.content || "";
  let parsed: { picks?: Array<{ sku: string; score?: number; reason?: string }> };
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error(`OpenAI curate returned non-JSON: ${content.slice(0, 300)}`);
  }

  const bySku = new Map(pool.map((p) => [String(p.sku), p]));
  const out: CuratedProduct[] = [];
  for (const pick of parsed.picks || []) {
    const product = bySku.get(String(pick.sku));
    if (!product) continue;
    out.push({
      product,
      reason: pick.reason || "",
      rank_score: pick.score ?? 0.5,
    });
  }

  // Fallback: if the LLM whiffed, just take the pre-ranked top N.
  if (out.length === 0) {
    return pool.slice(0, args.num).map((product) => ({
      product,
      reason: "top pre-ranked candidate (LLM returned no usable picks)",
      rank_score: 0.5,
    }));
  }

  return out.slice(0, args.num);
}
