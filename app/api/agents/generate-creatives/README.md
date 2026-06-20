# Generate Creatives — Hackathon Agent Endpoint

## What it does

`POST /api/agents/generate-creatives` — given a campaign prompt + product SKUs,
returns one "model wearing product" composite per SKU.

All reads go through **Transify** (creative-engine prod data). NO writes
anywhere — no Mongo, no S3. Compositing uses OpenAI's image edit endpoint.

## Required env vars (`.env.local`)

```bash
OPENAI_API_KEY=sk-...                              # for character pick + image edit
TRANSIFY_MONGO=https://transify.../mongo           # base URL of the Transify HTTP wrapper
TRANSIFY_AUTH=Bearer ey...                         # the full Authorization header value

# Optional — override per-client product collection
TRANSIFY_PRODUCT_COLLECTION=comifyEyewearIndustryItem
TRANSIFY_PRODUCT_SKU_FIELD=sku
```

> The character pool always comes from Transify collection `variation_images`
> filtered by `{ client_id, approval_status: "approved" }`.

## Request

```bash
curl -X POST http://localhost:3000/api/agents/generate-creatives \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "football season campaign, athletic urban energy",
    "client_id": "<creative-engine client_id>",
    "sub_brand_id": "<optional, narrows character pool>",
    "product_skus": ["1234", "5678"]
  }'
```

## Response

```json
{
  "prompt": "...",
  "character_pool_size": 27,
  "requested": 2,
  "succeeded": 2,
  "failed": 0,
  "results": [
    {
      "sku": "1234",
      "product_name": "Black Square Acetate",
      "product_image": "https://...",
      "character": {
        "id": "6a21...",
        "image_url": "https://genai-photoshoot-images.s3..."
      },
      "composite_image": "data:image/png;base64,iVBORw0...",
      "reason": "Athletic male suits the football urban brief",
      "score": 0.88,
      "latency_ms": 38420
    }
  ],
  "errors": []
}
```

> `composite_image` is a base64 data URL — drop it straight into `<img src>`.
> No S3 upload, no expiry.

## Save composite to disk (for quick eyeballing)

```bash
curl -s -X POST http://localhost:3000/api/agents/generate-creatives \
  -H "Content-Type: application/json" \
  -d '{"prompt":"campaign","client_id":"<id>","product_skus":["1234"]}' \
  | jq -r '.results[0].composite_image' \
  | sed 's|data:image/png;base64,||' \
  | base64 -d > /tmp/composite.png && open /tmp/composite.png
```

## Failure modes

| Error | Fix |
|---|---|
| `Character pool is empty` | No approved variation_images for this client/sub_brand in Transify |
| `product_not_found_in_transify` | SKU doesn't exist in `TRANSIFY_PRODUCT_COLLECTION` for this client, or SKU field name is different — set `TRANSIFY_PRODUCT_SKU_FIELD` |
| `Transify fetch failed: 401` | `TRANSIFY_AUTH` wrong (must include the full `Bearer ...` or whatever scheme) |
| `OpenAI 403 ... organization must be verified` | Verify org for `gpt-image-1` in OpenAI dashboard |

## What it does NOT touch

- ❌ No Mongo writes
- ❌ No S3 uploads
- ❌ No SmartCrop / layout / VideoFarm
- ❌ No fal.ai / Higgsfield
- ❌ No local Mongo dependency — pure Transify reads + OpenAI
