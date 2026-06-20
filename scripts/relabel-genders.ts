/**
 * Auto-label each composite's gender with OpenAI vision, so we don't depend on
 * the unreliable xlsx "male/female" column.
 *
 * Reads  data/composites_raw.json  (100 urls, no gender)
 * Writes data/composites.json      (same urls + a trustworthy `gender`)
 *
 * Run (reads .env.local for OPENAI_API_KEY):
 *   npx tsx scripts/relabel-genders.ts
 */

import { readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";

function loadEnvLocal() {
  const p = join(process.cwd(), ".env.local");
  if (!existsSync(p)) return;
  for (const line of readFileSync(p, "utf-8").split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq === -1) continue;
    const k = t.slice(0, eq).trim();
    let v = t.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!(k in process.env)) process.env[k] = v;
  }
}
loadEnvLocal();

const KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.VISION_MODEL || "gpt-4o-mini";

type Row = { item_id: string; composited_image_url: string; client_id: string };

async function labelOne(url: string): Promise<"male" | "female" | "unknown"> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        {
          role: "system",
          content:
            "You label fashion model photos. Look at the person wearing the eyewear and answer with EXACTLY one lowercase word: 'male' or 'female'. If genuinely unclear, answer 'female'.",
        },
        {
          role: "user",
          content: [
            { type: "text", text: "Is the model in this photo male or female? One word." },
            { type: "image_url", image_url: { url } },
          ],
        },
      ],
      max_tokens: 3,
      temperature: 0,
    }),
  });
  if (!res.ok) {
    console.warn(`  vision ${res.status} for ${url.slice(-30)}: ${(await res.text()).slice(0, 120)}`);
    return "unknown";
  }
  const data = await res.json();
  const out = String(data?.choices?.[0]?.message?.content || "").toLowerCase();
  if (out.includes("male") && !out.includes("female")) return "male";
  if (out.includes("female")) return "female";
  return "unknown";
}

async function main() {
  if (!KEY) throw new Error("OPENAI_API_KEY not set in .env.local");
  const rows: Row[] = JSON.parse(readFileSync(join(process.cwd(), "data", "composites_raw.json"), "utf-8"));
  console.log(`labeling ${rows.length} composites with ${MODEL}…`);

  const out: (Row & { gender: string })[] = [];
  let m = 0, f = 0, u = 0;
  // small concurrency so it finishes fast but doesn't hammer the API
  const BATCH = 6;
  for (let i = 0; i < rows.length; i += BATCH) {
    const slice = rows.slice(i, i + BATCH);
    const labels = await Promise.all(slice.map((r) => labelOne(r.composited_image_url)));
    slice.forEach((r, j) => {
      const g = labels[j] === "unknown" ? "female" : labels[j];
      if (g === "male") m++; else f++;
      if (labels[j] === "unknown") u++;
      out.push({ ...r, gender: g });
    });
    console.log(`  ${Math.min(i + BATCH, rows.length)}/${rows.length} done`);
  }

  writeFileSync(join(process.cwd(), "data", "composites.json"), JSON.stringify(out, null, 2));
  console.log(`\nwrote data/composites.json — male: ${m}, female: ${f} (${u} were unclear → female)`);
  console.log("now re-seed:  npx tsx scripts/seed.ts");
}

main().catch((e) => { console.error(e); process.exit(1); });
