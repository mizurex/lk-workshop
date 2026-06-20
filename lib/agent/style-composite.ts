/**
 * Agent 2 — Stylist.
 *
 * For a curated product, pick a gender-matched composite (model wearing it).
 * No generation — we reuse the pre-made composites already seeded.
 *
 * If a product has multiple gender-matched composites, pick deterministically
 * by index (rotated per call so repeated runs vary). If none exist for the
 * exact item, returns null and the caller drops the product.
 */

export type CompositeDoc = {
  item_id: string;
  gender: string; // "male" | "female"
  composited_image_url: string;
};

/**
 * Build an in-memory index: item_id -> gender -> composite urls.
 * Call once per request, reuse across all products.
 */
export function indexComposites(
  composites: CompositeDoc[],
): Map<string, { male: string[]; female: string[] }> {
  const idx = new Map<string, { male: string[]; female: string[] }>();
  for (const c of composites) {
    const key = String(c.item_id);
    if (!idx.has(key)) idx.set(key, { male: [], female: [] });
    const bucket = idx.get(key)!;
    if (c.gender === "male") bucket.male.push(c.composited_image_url);
    else if (c.gender === "female") bucket.female.push(c.composited_image_url);
  }
  return idx;
}

/**
 * Pick a composite for (sku, gender). `rotate` lets repeated feed generations
 * surface different shots of the same product.
 */
export function pickComposite(
  idx: Map<string, { male: string[]; female: string[] }>,
  sku: string,
  gender: "male" | "female",
  rotate = 0,
): string | null {
  const bucket = idx.get(String(sku));
  if (!bucket) return null;
  const urls = bucket[gender];
  if (!urls || urls.length === 0) return null;
  return urls[rotate % urls.length];
}
