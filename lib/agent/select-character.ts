/**
 * Pick the best character for a given product + campaign prompt, using
 * OpenAI's vision model. Pool is passed in (fetched live from Transify).
 *
 * No DB writes. No retries beyond OpenAI's defaults.
 */

import { Character } from "./characters";

export type CharacterSelection = {
  character: Character;
  reason: string;
  score: number;     // 0.0 - 1.0 confidence from the LLM
};

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

const SYSTEM_PROMPT = `You are a casting director for fashion product photoshoots.
Given a campaign brief, a product image, and a list of candidate model photos with metadata,
pick the SINGLE best candidate for this campaign.

Return ONLY a JSON object in this shape (no markdown, no prose around it):
{
  "character_id": "<one of the candidate ids>",
  "score": <0.0-1.0>,
  "reason": "<one short sentence explaining why this candidate fits>"
}`;

export async function selectCharacterForProduct(args: {
  pool: Character[];
  productImageUrl: string;
  productName?: string;
  productCategory?: string;
  campaignPrompt: string;
  apiKey: string;
  model?: string;
}): Promise<CharacterSelection> {
  if (args.pool.length === 0) {
    throw new Error("Character pool is empty — no approved variation_images for this client/sub_brand");
  }
  const model = args.model || "gpt-4o-mini";

  // Compact candidate list — id + whatever metadata we got from Transify.
  const candidates = args.pool.map((c) => ({
    id: c.id,
    prompt_excerpt: c.meta.prompt_excerpt,
    tags: c.meta.tags,
  }));

  const userText = JSON.stringify({
    campaign_brief: args.campaignPrompt,
    product: {
      name: args.productName || "",
      category: args.productCategory || "",
    },
    candidates,
    instructions:
      "Pick exactly one candidate. Return only JSON with character_id, score, reason.",
  });

  const body = {
    model,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: [
          { type: "text", text: userText },
          { type: "image_url", image_url: { url: args.productImageUrl } },
        ],
      },
    ],
    max_tokens: 300,
    temperature: 0.3,
  };

  const res = await fetch(OPENAI_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${args.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`OpenAI ${res.status}: ${errBody.slice(0, 500)}`);
  }

  const data = await res.json();
  const content: string | undefined = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error(`OpenAI returned no content: ${JSON.stringify(data).slice(0, 500)}`);
  }

  const cleaned = content.replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();

  let parsed: { character_id: string; score: number; reason: string };
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error(`OpenAI returned non-JSON content: ${content.slice(0, 500)}`);
  }

  const character = args.pool.find((c) => c.id === parsed.character_id);
  if (!character) {
    // Soft fallback: LLM hallucinated an id. Take the first candidate.
    return {
      character: args.pool[0],
      reason: `LLM picked unknown id "${parsed.character_id}", falling back to first candidate. Original reason: ${parsed.reason}`,
      score: parsed.score ?? 0.5,
    };
  }

  return { character, reason: parsed.reason, score: parsed.score };
}
