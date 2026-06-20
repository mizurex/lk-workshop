/**
 * Fetch the character pool LIVE from Transify.
 *
 * "Characters" here = approved `variation_images` from the creative engine —
 * each is a model already wearing some outfit, which OpenAI/nano-banana will
 * then edit the product onto.
 *
 * Collection: variation_images
 * Filter:     { client_id, approval_status: "approved" }
 * URL field:  image_url   (NOT s3_url)
 *
 * No hardcoded list. No mock data. One call to Transify per request.
 */

import { transifyList } from "./transify";

export type Character = {
  id: string;
  image_url: string;
  meta: {
    sub_brand_id?: string;
    variation_config_id?: string;
    tags?: any;
    prompt_excerpt?: string;
  };
};

type VariationImageDoc = {
  _id: string;
  client_id: string;
  sub_brand_id?: string;
  image_url: string;
  approval_status: string;
  variation_config_id?: string;
  generation_meta?: { final_prompt?: string };
  tags?: any;
};

export async function fetchCharacterPool(args: {
  clientId: string;
  subBrandId?: string;
  limit?: number;
}): Promise<Character[]> {
  const filter: Record<string, any> = {
    client_id: args.clientId,
    approval_status: "approved",
  };
  if (args.subBrandId) filter.sub_brand_id = args.subBrandId;

  const docs = await transifyList<VariationImageDoc>({
    collection: "variation_images",
    filter,
    limit: args.limit ?? 30,
  });

  return docs
    .filter((d) => !!d.image_url)
    .map((d) => ({
      id: String(d._id),
      image_url: d.image_url,
      meta: {
        sub_brand_id: d.sub_brand_id,
        variation_config_id: d.variation_config_id,
        tags: d.tags,
        prompt_excerpt: d.generation_meta?.final_prompt?.slice(0, 300),
      },
    }));
}
