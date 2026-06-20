/**
 * Build the cf_products set from whatever we have.
 *
 * The 100 composites are the source of truth for "what can we actually show".
 * Each composite knows its item_id + model gender. For every composite item we
 * emit a product doc. If the real catalog metadata for that SKU happens to be
 * present (products.json), we merge it in for richer tags; otherwise we emit a
 * lightweight stub so the feed still works.
 *
 * Result: every showable photo has a product, the curator always has a pool.
 */

export type CompositeRow = {
  item_id: string;
  gender: string; // "male" | "female"
  composited_image_url: string;
};

export function buildProducts(
  composites: CompositeRow[],
  realProducts: any[],
): any[] {
  // index real metadata by sku
  const realBySku = new Map<string, any>();
  for (const p of realProducts) realBySku.set(String(p.sku), p);

  // collect genders + a sample photo per composite item
  const agg = new Map<
    string,
    { male: number; female: number; sample: string }
  >();
  for (const c of composites) {
    const id = String(c.item_id);
    if (!agg.has(id)) agg.set(id, { male: 0, female: 0, sample: c.composited_image_url });
    const a = agg.get(id)!;
    if (c.gender === "male") a.male++;
    else if (c.gender === "female") a.female++;
  }

  const out: any[] = [];
  for (const [itemId, a] of agg) {
    const real = realBySku.get(itemId);
    if (real) {
      // real metadata wins; drop the Compass extended-JSON _id ({$oid}) so
      // Atlas generates a fresh ObjectId, and ensure sku is a string.
      const { _id, ...rest } = real;
      out.push({ ...rest, sku: itemId, is_stub: false });
      continue;
    }
    // derive a gender label from the composites we have
    const gender =
      a.male && a.female ? "Unisex" : a.male ? "Men" : "Women";
    out.push({
      sku: itemId,
      name: `Eyewear ${itemId}`,
      category: "eyeframe",
      gender,
      // no bare product shot for stubs — the feed falls back to the composite
      image: a.sample,
      is_stub: true,
    });
  }
  return out;
}
