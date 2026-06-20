/**
 * Thin wrapper around the Transify Mongo HTTP API.
 *
 *   POST {TRANSIFY_MONGO}/{collection}/list
 *   body: { filter, skip, limit }
 *   headers: { Authorization: <TRANSIFY_AUTH> }
 *
 * Returns docs from `response.data.data.docs`.
 */

const TRANSIFY_BASE = process.env.TRANSIFY_MONGO;
const TRANSIFY_AUTH = process.env.TRANSIFY_AUTH;

export async function transifyList<T = any>(args: {
  collection: string;
  filter: Record<string, any>;
  limit?: number;
  skip?: number;
}): Promise<T[]> {
  if (!TRANSIFY_BASE) throw new Error("TRANSIFY_MONGO env var not set");
  if (!TRANSIFY_AUTH) throw new Error("TRANSIFY_AUTH env var not set");

  const res = await fetch(`${TRANSIFY_BASE}/${args.collection}/list`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: TRANSIFY_AUTH,
    },
    body: JSON.stringify({
      filter: args.filter,
      skip: args.skip ?? 0,
      limit: args.limit ?? 100,
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(
      `Transify ${args.collection}/list ${res.status}: ${errBody.slice(0, 500)}`,
    );
  }

  const json = await res.json();
  const docs = json?.data?.docs;
  if (!Array.isArray(docs)) {
    throw new Error(
      `Transify ${args.collection}/list returned unexpected shape: ${JSON.stringify(json).slice(0, 300)}`,
    );
  }
  return docs as T[];
}
