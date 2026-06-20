/**
 * POST /api/agents/generate-creatives
 *
 * Hackathon agent endpoint. Given a campaign prompt + list of product SKUs,
 * returns one composite ("model wearing product") per SKU.
 *
 * All reads go through Transify (creative-engine prod data). NO writes
 * anywhere — no Mongo, no S3.
 *
 * Pipeline per product:
 *   1. Fetch product from Transify (collection set by env TRANSIFY_PRODUCT_COLLECTION)
 *   2. Ask OpenAI vision which approved character from the live pool fits this product + campaign
 *   3. Call OpenAI image edit to composite character + product
 *   4. Return composite as a base64 data URL
 *
 * Body:
 *   {
 *     prompt: string,            // campaign brief
 *     product_skus: string[],
 *     client_id: string,         // creative-engine client id (used to scope characters + products)
 *     sub_brand_id?: string,     // optional, narrows character pool
 *     character_pool_size?: number  // default 30
 *   }
 */

import { NextRequest, NextResponse } from "next/server";
import { fetchCharacterPool } from "@/lib/agent/characters";
import { selectCharacterForProduct } from "@/lib/agent/select-character";
import { composeVto } from "@/lib/agent/fal-vto";
import { transifyList } from "@/lib/agent/transify";

export const dynamic = "force-dynamic";
export const maxDuration = 300; // 5 min — OpenAI image edits run in parallel per product

type GenerateBody = {
  prompt: string;
  product_skus: string[];
  client_id: string;
  sub_brand_id?: string;
  character_pool_size?: number;
};

type ProductDoc = {
  sku?: string;
  productId?: string;
  name?: string;
  title?: string;
  category?: string;
  image?: string;
  imageHigherRes?: string;
};

const PRODUCT_COLLECTION =
  process.env.TRANSIFY_PRODUCT_COLLECTION || "comifyEyewearIndustryItem";
const PRODUCT_SKU_FIELD = process.env.TRANSIFY_PRODUCT_SKU_FIELD || "sku";

async function fetchProductsBySkus(
  skus: string[],
  clientId: string,
): Promise<Map<string, ProductDoc>> {
  if (skus.length === 0) return new Map();

  const filter: Record<string, any> = {
    [PRODUCT_SKU_FIELD]: { $in: skus },
    client: clientId,
  };

  const docs = await transifyList<ProductDoc & Record<string, any>>({
    collection: PRODUCT_COLLECTION,
    filter,
    limit: skus.length * 2,
  });

  const bySku = new Map<string, ProductDoc>();
  for (const d of docs) {
    const sku = String(d[PRODUCT_SKU_FIELD] ?? d.sku ?? d.productId ?? "");
    if (sku && !bySku.has(sku)) bySku.set(sku, d);
  }
  return bySku;
}

function pickProductImage(p: ProductDoc): string | undefined {
  return p.imageHigherRes || p.image;
}

function pickProductName(p: ProductDoc): string {
  return p.name || p.title || "";
}

export async function POST(request: NextRequest) {
  // ── 1. Parse + validate input ───────────────────────────────────────────
  let body: GenerateBody;
  try {
    body = (await request.json()) as GenerateBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.prompt || typeof body.prompt !== "string") {
    return NextResponse.json({ error: "Missing 'prompt'" }, { status: 400 });
  }
  if (!Array.isArray(body.product_skus) || body.product_skus.length === 0) {
    return NextResponse.json({ error: "Missing 'product_skus' (non-empty array)" }, { status: 400 });
  }
  if (body.product_skus.length > 20) {
    return NextResponse.json({ error: "Maximum 20 products per request" }, { status: 400 });
  }
  if (!body.client_id) {
    return NextResponse.json({ error: "Missing 'client_id'" }, { status: 400 });
  }

  const openaiKey = process.env.OPENAI_API_KEY;
  if (!openaiKey) {
    return NextResponse.json({ error: "OPENAI_API_KEY not set on the server" }, { status: 500 });
  }
  const falKey = process.env.FAL_KEY;
  if (!falKey) {
    return NextResponse.json({ error: "FAL_KEY not set on the server" }, { status: 500 });
  }
  if (!process.env.TRANSIFY_MONGO || !process.env.TRANSIFY_AUTH) {
    return NextResponse.json(
      { error: "TRANSIFY_MONGO and TRANSIFY_AUTH must both be set on the server" },
      { status: 500 },
    );
  }

  const skus = body.product_skus.map(String);

  // ── 2. Fetch character pool + products in parallel ──────────────────────
  let characterPool, productsBySku;
  try {
    [characterPool, productsBySku] = await Promise.all([
      fetchCharacterPool({
        clientId: body.client_id,
        subBrandId: body.sub_brand_id,
        limit: body.character_pool_size ?? 30,
      }),
      fetchProductsBySkus(skus, body.client_id),
    ]);
  } catch (e) {
    return NextResponse.json(
      { error: `Transify fetch failed: ${(e as Error).message}` },
      { status: 502 },
    );
  }

  if (characterPool.length === 0) {
    return NextResponse.json(
      {
        error:
          "Character pool is empty. No approved variation_images in Transify for this client_id" +
          (body.sub_brand_id ? "/sub_brand_id" : "") +
          ".",
      },
      { status: 404 },
    );
  }

  // ── 3. Process each product in parallel ─────────────────────────────────
  const results: any[] = [];
  const errors: Array<{ sku: string; error: string }> = [];

  await Promise.all(
    skus.map(async (sku) => {
      const t0 = Date.now();
      try {
        const product = productsBySku.get(sku);
        if (!product) {
          errors.push({ sku, error: "product_not_found_in_transify" });
          return;
        }
        const productImage = pickProductImage(product);
        if (!productImage) {
          errors.push({ sku, error: "product_has_no_image" });
          return;
        }

        // Step A — LLM picks a character from the live pool
        const sel = await selectCharacterForProduct({
          pool: characterPool,
          productImageUrl: productImage,
          productName: pickProductName(product),
          productCategory: product.category || "",
          campaignPrompt: body.prompt,
          apiKey: openaiKey,
        });

        // Step B — OpenAI composites character + product
        const vto = await composeVto({
          modelImageUrl: sel.character.image_url,
          productImageUrl: productImage,
          falKey,
        });

        results.push({
          sku,
          product_name: pickProductName(product),
          product_image: productImage,
          character: {
            id: sel.character.id,
            image_url: sel.character.image_url,
          },
          composite_image: vto.image_url,
          reason: sel.reason,
          score: sel.score,
          latency_ms: Date.now() - t0,
        });
      } catch (e) {
        errors.push({
          sku,
          error: (e as Error).message?.slice(0, 500) || "unknown_error",
        });
      }
    }),
  );

  return NextResponse.json({
    prompt: body.prompt,
    character_pool_size: characterPool.length,
    requested: skus.length,
    succeeded: results.length,
    failed: errors.length,
    results,
    errors,
  });
}
