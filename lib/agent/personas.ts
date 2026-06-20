/**
 * Persona model for the personalized feed.
 *
 * Gender is the HARD filter (our composites are gender-labeled male/female).
 * age_group is a SOFT signal the curator agent uses against product tags
 * (fashion_ability, recency, collection) — neither composites nor products
 * carry a clean age field, so we don't filter on it.
 */

export type Persona = {
  key: string;
  gender: "male" | "female";
  age_group: "genz" | "millennial";
  vibe_hint: string; // fed to the curator LLM as soft guidance
};

export const PERSONAS: Record<string, Persona> = {
  genz_male: {
    key: "genz_male",
    gender: "male",
    age_group: "genz",
    vibe_hint:
      "Gen-Z male: bold, trendy, streetwear-leaning, newer/innovative frames, statement shapes.",
  },
  genz_female: {
    key: "genz_female",
    gender: "female",
    age_group: "genz",
    vibe_hint:
      "Gen-Z female: trendy, playful, cat-eye / colorful / fashion-forward, newer launches.",
  },
  millennial_male: {
    key: "millennial_male",
    gender: "male",
    age_group: "millennial",
    vibe_hint:
      "Millennial male: classic, professional, versatile, understated premium frames.",
  },
  millennial_female: {
    key: "millennial_female",
    gender: "female",
    age_group: "millennial",
    vibe_hint:
      "Millennial female: elegant, polished, versatile everyday-to-office styles.",
  },
};

export function getPersona(key: string): Persona | undefined {
  return PERSONAS[key];
}

/** Which product.gender values are eligible for a persona's model gender. */
export function eligibleProductGenders(p: Persona): string[] {
  return p.gender === "male" ? ["Men", "Unisex"] : ["Women", "Unisex"];
}
