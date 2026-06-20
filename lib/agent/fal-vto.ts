/**
 * fal.ai VTO — composite a product onto a model photo.
 *
 * Takes a model composite (the "canvas" — a person) + a product image (eyewear)
 * and returns a NEW image of that model wearing the product, via fal's
 * nano-banana-2/edit model. Uses fal's queue API directly (no SDK).
 *
 * Returns a temporary fal-hosted URL (~1h). Fine for the demo (we store the
 * URL in cf_feeds and show it).
 */

const FAL_BASE = "https://queue.fal.run";
const MODEL = process.env.FAL_VTO_MODEL || "fal-ai/nano-banana-2/edit";

// Default when reusing an existing model composite (swap the eyewear).
const SWAP_PROMPT =
  "Replace the eyewear on the person in the first image with the exact eyewear product " +
  "shown in the second image. Match the product's shape, color, and material precisely. " +
  "Keep the person's face, hair, skin, expression, pose, lighting and background unchanged. " +
  "Photorealistic, no warping, no text, no watermark, single subject.";

// Clause appended to a user character prompt so the generated eyewear matches
// the supplied product image exactly.
const PRODUCT_FIDELITY =
  " The eyeglasses on the person must exactly match the eyewear product shown in the " +
  "provided product image — same frame shape, rim thickness, color, and material. The " +
  "eyewear is the hero and must be sharply in focus.";

export type FalVtoResult = {
  image_url: string;
  request_id: string;
  latency_ms: number;
};

export async function composeVto(args: {
  productImageUrl: string;
  modelImageUrl?: string; // when omitted, the model is generated from `prompt`
  prompt?: string; // user character/look description (overrides the default)
  falKey: string;
  pollIntervalMs?: number;
  maxWaitMs?: number;
}): Promise<FalVtoResult> {
  const pollInterval = args.pollIntervalMs ?? 2000;
  const maxWait = args.maxWaitMs ?? 120_000; // 2 min cap per image
  const t0 = Date.now();

  // Two modes:
  //  - model composite given  → swap the eyewear on that person
  //  - only a prompt given     → generate a fresh model (per prompt) wearing the product
  const prompt = args.prompt
    ? args.prompt + PRODUCT_FIDELITY
    : SWAP_PROMPT;
  const image_urls = args.modelImageUrl
    ? [args.modelImageUrl, args.productImageUrl]
    : [args.productImageUrl];

  const submitBody = {
    prompt,
    image_urls,
    num_images: 1,
    output_format: "png",
  };

  // 1. Submit to queue
  const submitRes = await fetch(`${FAL_BASE}/${MODEL}`, {
    method: "POST",
    headers: { Authorization: `Key ${args.falKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(submitBody),
  });
  if (!submitRes.ok) {
    throw new Error(`fal submit ${submitRes.status}: ${(await submitRes.text()).slice(0, 300)}`);
  }
  const { request_id, status_url, response_url } = await submitRes.json();

  // 2. Poll until terminal
  const deadline = Date.now() + maxWait;
  let status = "IN_QUEUE";
  while (Date.now() < deadline) {
    const sres = await fetch(status_url, { headers: { Authorization: `Key ${args.falKey}` } });
    if (!sres.ok) throw new Error(`fal status ${sres.status}: ${(await sres.text()).slice(0, 200)}`);
    status = (await sres.json()).status;
    if (status === "COMPLETED") break;
    if (status === "FAILED" || status === "CANCELED") {
      throw new Error(`fal request ${request_id} ${status}`);
    }
    await new Promise((r) => setTimeout(r, pollInterval));
  }
  if (status !== "COMPLETED") {
    throw new Error(`fal request ${request_id} timed out after ${maxWait}ms (last: ${status})`);
  }

  // 3. Fetch result
  const rres = await fetch(response_url, { headers: { Authorization: `Key ${args.falKey}` } });
  if (!rres.ok) throw new Error(`fal result ${rres.status}: ${(await rres.text()).slice(0, 200)}`);
  const data = await rres.json();
  const imageUrl = data?.images?.[0]?.url;
  if (!imageUrl) {
    throw new Error(`fal result has no image: ${JSON.stringify(data).slice(0, 300)}`);
  }

  return { image_url: imageUrl, request_id, latency_ms: Date.now() - t0 };
}
