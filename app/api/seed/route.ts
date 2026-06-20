import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

/* ─────────────────────── PERSONAS ─────────────────────── */

const personas = [
  {
    personaId: 1, userId: "910000000001",
    name: "Persona 1", label: "GenZ Male", initial: "1",
    bgColor: "#e0e7ff", textColor: "#4338ca",
    description: "GenZ male personalization",
    ageGroup: "18-25", gender: "male", userType: "new",
    theme: { accent: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)", accentText: "#ffffff", border: "#334155" },
    preferences: { topCategories: ["Eyeglasses - Men", "Sunglasses - Men"], topBrands: ["Lenskart Hustlr", "Vincent Chase", "Lenskart Air"], priceRange: { min: 800, max: 3000 }, preferredFit: "Medium", hasGold: false },
  },
  {
    personaId: 2, userId: "910000000002",
    name: "Persona 2", label: "GenZ Female", initial: "2",
    bgColor: "#fdf2f8", textColor: "#db2777",
    description: "GenZ female personalization",
    ageGroup: "18-25", gender: "female", userType: "new",
    theme: { bgTint: "rgba(253,242,248,0.12)", accent: "linear-gradient(135deg, #fdf2f8 0%, #fce7f3 50%, #fbcfe8 100%)", accentText: "#9d174d", border: "#f9a8d4" },
    preferences: { topCategories: ["Eyeglasses - Women", "Sunglasses - Women"], topBrands: ["Vincent Chase", "Lenskart Hustlr", "Lenskart Air"], priceRange: { min: 500, max: 2500 }, preferredFit: "Medium", hasGold: false },
  },
];

/* ─────────────── PRODUCT RECOMMENDATIONS (real format) ─────────────── */

const recommendations: Record<string, Record<string, unknown>[]> = {
  // ── Ravi: GenZ guy, trendy, Hustlr/VC/LA ──
  "910000000001": [
    {
      sku: "207671", category: "eyeframe", brand_name: "Lenskart Hustlr", classification: "eyeframe", gender: "Unisex",
      frame_size: "Medium", frame_shape: "Square", frame_type: "Full Rim", frame_color: "dark night", frame_material: "TR90",
      price: 2000, rating: 4.8, review_count: 13671, isBestSeller: true, collection: "Hustlr",
      name: "Dark night lenskart hustlr square eyeframes",
      short_description: "Dark Night Full Rim Square Lenskart Hustlr Eyeglasses",
      image: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/480x480/9df78eab33525d08d6e5fb8d27136e95//l/i/dark-night-full-rim-wayfarer_207671_1.jpg",
      imageHigherRes: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/1080x1080/9df78eab33525d08d6e5fb8d27136e95//l/i/dark-night-full-rim-wayfarer_207671_1.jpg",
      product_url: "https://www.lenskart.com/lenskart-hustlr-la-e15417-c10-eyeglasses.html",
      colorVariants: [{ color: "#5a5a5a", variantSku: "207671-C1" }, { color: "#b8956a", variantSku: "207671-C2" }, { color: "#2d4a6f", variantSku: "207671-C3" }],
      offer: "Flat 50% Off with Gold", goldPrice: 1400, personalizationScore: 0.96,
    },
    {
      sku: "139109", category: "eyeframe", brand_name: "Vincent Chase Online", classification: "eyeframe", gender: "Unisex",
      frame_size: "Medium", frame_shape: "Square", frame_type: "Full Rim", frame_color: "black", frame_material: "HD Acetate",
      price: 800, rating: 4.7, review_count: 3156, isBestSeller: false, collection: "HD Acetate",
      name: "Black vincent chase online square eyeframes",
      short_description: "Blue Black Full Rim Square Vincent Chase HD Acetate Eyeglasses",
      image: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/480x480/9df78eab33525d08d6e5fb8d27136e95//v/i/vincent-chase-vc-e11797-c3-eyeglasses_g_5965_1.jpg",
      imageHigherRes: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/1080x1080/9df78eab33525d08d6e5fb8d27136e95//v/i/vincent-chase-vc-e11797-c3-eyeglasses_g_5965_1.jpg",
      product_url: "https://www.lenskart.com/blue-black-full-rim-square-medium-size-53-vincent-chase-hd-acetate-vc-e11797-c3-colored-lens-tinted-eyeglasses.html",
      colorVariants: [{ color: "#000000", variantSku: "139109-C1" }, { color: "#708090", variantSku: "139109-C2" }, { color: "#8b4513", variantSku: "139109-C3" }],
      offer: "Buy 1 Get 1 Free", goldPrice: 560, personalizationScore: 0.91,
    },
    {
      sku: "146653", category: "eyeframe", brand_name: "Lenskart Air", classification: "eyeframe", gender: "Unisex",
      frame_size: "Medium", frame_shape: "Rectangle", frame_type: "Full Rim", frame_color: "black", frame_material: "Ultem",
      price: 2000, rating: 4.8, review_count: 956, isBestSeller: false, collection: "CLASSICS",
      name: "Black lenskart air rectangle eyeframes",
      short_description: "Matte Black Full Rim Rectangle Lenskart Air Flex Eyeglasses",
      image: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/480x480/9df78eab33525d08d6e5fb8d27136e95//l/i/Matte-Black-Full-Rim-Rectangle-Lenskart-Air-Flex-LA-E13776-C1-Eyeglasses_lenskart-air-la-e13776-c1-eyeglasses_g_5347_107_02_2022.jpg",
      imageHigherRes: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/1080x1080/9df78eab33525d08d6e5fb8d27136e95//l/i/Matte-Black-Full-Rim-Rectangle-Lenskart-Air-Flex-LA-E13776-C1-Eyeglasses_lenskart-air-la-e13776-c1-eyeglasses_g_5347_107_02_2022.jpg",
      product_url: "https://www.lenskart.com/lenskar-air-la-e13776-c1-eyeglasses.html",
      colorVariants: [{ color: "#1a1a1a", variantSku: "146653-C1" }, { color: "#8B7355", variantSku: "146653-C2" }, { color: "#c0c0c0", variantSku: "146653-C3" }],
      offer: "Buy 1 Get 1 Free", goldPrice: 1400, personalizationScore: 0.85,
    },
    {
      sku: "142515", category: "eyeframe", brand_name: "John Jacobs", classification: "eyeframe", gender: "Unisex",
      frame_size: "Medium", frame_shape: "Square", frame_type: "Full Rim", frame_color: "black", frame_material: "Italian Acetate",
      price: 4000, rating: 4.8, review_count: 841, isBestSeller: false, collection: "Rich Acetate",
      name: "Black john jacobs wayfarer eyeframes",
      short_description: "Matte Black Full Rim Wayfarer John Jacobs Rich Acetate Eyeglasses",
      image: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/480x480/9df78eab33525d08d6e5fb8d27136e95//j/o/john-jacobs-jj-e13343-c2-eyeglasses_g_5786.jpg",
      imageHigherRes: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/1080x1080/9df78eab33525d08d6e5fb8d27136e95//j/o/john-jacobs-jj-e13343-c2-eyeglasses_g_5786.jpg",
      product_url: "https://www.lenskart.com/john-jacobs-jj-e13343-c2-eyeglasses.html",
      colorVariants: [{ color: "#333333", variantSku: "142515-C1" }, { color: "#c4a882", variantSku: "142515-C2" }, { color: "#4a6fa5", variantSku: "142515-C3" }],
      offer: "Buy 1 Get 1 Free", goldPrice: 2800, personalizationScore: 0.78,
    },
    {
      sku: "131315", category: "sunglasses", brand_name: "Vincent Chase Online", classification: "sunglasses", gender: "Unisex",
      frame_size: "Wide", frame_shape: "Square", frame_type: "Full Rim", frame_color: "black", frame_material: "Polycarbonate",
      price: 600, rating: 4.8, review_count: 529, isBestSeller: false, collection: "Style Cast (PC)",
      name: "Black vincent chase online square sunglasses",
      short_description: "Matte Black Grey Full Rim Wayfarer Vincent Chase Polarized Sunglasses",
      image: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/480x480/9df78eab33525d08d6e5fb8d27136e95//v/i/matte-black-grey-full-rim-wayfarer-vincent-chase-style-cast-pc-vc-s11742-c1-polarized-sunglasses__dsc6892_cp.jpg",
      imageHigherRes: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/1080x1080/9df78eab33525d08d6e5fb8d27136e95//v/i/matte-black-grey-full-rim-wayfarer-vincent-chase-style-cast-pc-vc-s11742-c1-polarized-sunglasses__dsc6892_cp.jpg",
      product_url: "https://www.lenskart.com/vincent-chase-vc-s11742-c1-sunglasses.html",
      colorVariants: [{ color: "#1a1a1a", variantSku: "131315-C1" }, { color: "#c0a870", variantSku: "131315-C2" }, { color: "#4169e1", variantSku: "131315-C3" }],
      offer: "Flat 50% Off with Gold", goldPrice: 420, personalizationScore: 0.72,
    },
  ],

  // Persona 2: GenZ female
  "910000000002": [
    {
      sku: "139109", category: "eyeframe", brand_name: "Vincent Chase Online", classification: "eyeframe", gender: "Unisex",
      frame_size: "Medium", frame_shape: "Square", frame_type: "Full Rim", frame_color: "black", frame_material: "HD Acetate",
      price: 800, rating: 4.7, review_count: 3156, isBestSeller: true, collection: "HD Acetate",
      name: "Black vincent chase online square eyeframes",
      short_description: "Blue Black Full Rim Square Vincent Chase HD Acetate Eyeglasses",
      image: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/480x480/9df78eab33525d08d6e5fb8d27136e95//v/i/vincent-chase-vc-e11797-c3-eyeglasses_g_5965_1.jpg",
      imageHigherRes: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/1080x1080/9df78eab33525d08d6e5fb8d27136e95//v/i/vincent-chase-vc-e11797-c3-eyeglasses_g_5965_1.jpg",
      product_url: "https://www.lenskart.com/blue-black-full-rim-square-medium-size-53-vincent-chase-hd-acetate-vc-e11797-c3-colored-lens-tinted-eyeglasses.html",
      colorVariants: [{ color: "#000000", variantSku: "139109-C1" }, { color: "#708090", variantSku: "139109-C2" }, { color: "#8b4513", variantSku: "139109-C3" }],
      offer: "Buy 1 Get 1 Free", goldPrice: 560, personalizationScore: 0.97,
    },
    {
      sku: "207671", category: "eyeframe", brand_name: "Lenskart Hustlr", classification: "eyeframe", gender: "Unisex",
      frame_size: "Medium", frame_shape: "Square", frame_type: "Full Rim", frame_color: "dark night", frame_material: "TR90",
      price: 2000, rating: 4.8, review_count: 13671, isBestSeller: true, collection: "Hustlr",
      name: "Dark night lenskart hustlr square eyeframes",
      short_description: "Dark Night Full Rim Square Lenskart Hustlr Eyeglasses",
      image: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/480x480/9df78eab33525d08d6e5fb8d27136e95//l/i/dark-night-full-rim-wayfarer_207671_1.jpg",
      imageHigherRes: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/1080x1080/9df78eab33525d08d6e5fb8d27136e95//l/i/dark-night-full-rim-wayfarer_207671_1.jpg",
      product_url: "https://www.lenskart.com/lenskart-hustlr-la-e15417-c10-eyeglasses.html",
      colorVariants: [{ color: "#5a5a5a", variantSku: "207671-C1" }, { color: "#b8956a", variantSku: "207671-C2" }, { color: "#2d4a6f", variantSku: "207671-C3" }],
      offer: "Flat 50% Off with Gold", goldPrice: 1400, personalizationScore: 0.92,
    },
    {
      sku: "146653", category: "eyeframe", brand_name: "Lenskart Air", classification: "eyeframe", gender: "Unisex",
      frame_size: "Medium", frame_shape: "Rectangle", frame_type: "Full Rim", frame_color: "black", frame_material: "Ultem",
      price: 2000, rating: 4.8, review_count: 956, isBestSeller: false, collection: "CLASSICS",
      name: "Black lenskart air rectangle eyeframes",
      short_description: "Matte Black Full Rim Rectangle Lenskart Air Flex Eyeglasses",
      image: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/480x480/9df78eab33525d08d6e5fb8d27136e95//l/i/Matte-Black-Full-Rim-Rectangle-Lenskart-Air-Flex-LA-E13776-C1-Eyeglasses_lenskart-air-la-e13776-c1-eyeglasses_g_5347_107_02_2022.jpg",
      imageHigherRes: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/1080x1080/9df78eab33525d08d6e5fb8d27136e95//l/i/Matte-Black-Full-Rim-Rectangle-Lenskart-Air-Flex-LA-E13776-C1-Eyeglasses_lenskart-air-la-e13776-c1-eyeglasses_g_5347_107_02_2022.jpg",
      product_url: "https://www.lenskart.com/lenskar-air-la-e13776-c1-eyeglasses.html",
      colorVariants: [{ color: "#1a1a1a", variantSku: "146653-C1" }, { color: "#8B7355", variantSku: "146653-C2" }, { color: "#c0c0c0", variantSku: "146653-C3" }],
      offer: "Buy 1 Get 1 Free", goldPrice: 1400, personalizationScore: 0.84,
    },
    {
      sku: "131315", category: "sunglasses", brand_name: "Vincent Chase Online", classification: "sunglasses", gender: "Unisex",
      frame_size: "Wide", frame_shape: "Square", frame_type: "Full Rim", frame_color: "black", frame_material: "Polycarbonate",
      price: 600, rating: 4.8, review_count: 529, isBestSeller: false, collection: "Style Cast (PC)",
      name: "Black vincent chase online square sunglasses",
      short_description: "Matte Black Grey Full Rim Wayfarer Vincent Chase Polarized Sunglasses",
      image: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/480x480/9df78eab33525d08d6e5fb8d27136e95//v/i/matte-black-grey-full-rim-wayfarer-vincent-chase-style-cast-pc-vc-s11742-c1-polarized-sunglasses__dsc6892_cp.jpg",
      imageHigherRes: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/1080x1080/9df78eab33525d08d6e5fb8d27136e95//v/i/matte-black-grey-full-rim-wayfarer-vincent-chase-style-cast-pc-vc-s11742-c1-polarized-sunglasses__dsc6892_cp.jpg",
      product_url: "https://www.lenskart.com/vincent-chase-vc-s11742-c1-sunglasses.html",
      colorVariants: [{ color: "#1a1a1a", variantSku: "131315-C1" }, { color: "#c0a870", variantSku: "131315-C2" }, { color: "#4169e1", variantSku: "131315-C3" }],
      offer: "Flat 50% Off with Gold", goldPrice: 420, personalizationScore: 0.72,
    },
    {
      sku: "142515", category: "eyeframe", brand_name: "John Jacobs", classification: "eyeframe", gender: "Unisex",
      frame_size: "Medium", frame_shape: "Square", frame_type: "Full Rim", frame_color: "black", frame_material: "Italian Acetate",
      price: 4000, rating: 4.8, review_count: 841, isBestSeller: false, collection: "Rich Acetate",
      name: "Black john jacobs wayfarer eyeframes",
      short_description: "Matte Black Full Rim Wayfarer John Jacobs Rich Acetate Eyeglasses",
      image: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/480x480/9df78eab33525d08d6e5fb8d27136e95//j/o/john-jacobs-jj-e13343-c2-eyeglasses_g_5786.jpg",
      imageHigherRes: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/1080x1080/9df78eab33525d08d6e5fb8d27136e95//j/o/john-jacobs-jj-e13343-c2-eyeglasses_g_5786.jpg",
      product_url: "https://www.lenskart.com/john-jacobs-jj-e13343-c2-eyeglasses.html",
      colorVariants: [{ color: "#333333", variantSku: "142515-C1" }, { color: "#c4a882", variantSku: "142515-C2" }, { color: "#4a6fa5", variantSku: "142515-C3" }],
      offer: "Buy 1 Get 1 Free", goldPrice: 2800, personalizationScore: 0.65,
    },
  ],
};

/* ─────────────────────── SEED HANDLER ─────────────────────── */

async function seedData() {
  const db = await getDb();

  // ── Seed personas ──
  const personaCol = db.collection("lk-personas");
  await personaCol.deleteMany({ personaId: { $in: personas.map((p) => p.personaId) } });
  await personaCol.insertMany(personas);

  // ── Seed product recommendations ──
  const recCol = db.collection("lk-workshop");
  const userIds = Object.keys(recommendations);
  await recCol.deleteMany({ userId: { $in: userIds } });

  const recDocs = userIds.map((userId) => ({
    userId,
    recommendations: recommendations[userId],
    channel: "web",
    createdAt: Math.floor(Date.now() / 1000),
  }));
  await recCol.insertMany(recDocs);

  return {
    success: true,
    message: `Seeded ${personas.length} personas + ${userIds.length} recommendation sets (${Object.values(recommendations).flat().length} total products)`,
    personas: personas.map((p) => ({
      id: p.personaId,
      name: p.name,
      label: p.label,
      ageGroup: p.ageGroup,
      gender: p.gender,
      userType: p.userType,
      userId: p.userId,
      products: recommendations[p.userId]?.length || 0,
    })),
  };
}

// GET so you can just visit /api/seed in browser
export async function GET() {
  try {
    const result = await seedData();
    return NextResponse.json(result);
  } catch (error) {
    console.error("Seed failed:", error);
    return NextResponse.json({ error: "Failed to seed data" }, { status: 500 });
  }
}

export async function POST() {
  try {
    const result = await seedData();
    return NextResponse.json(result);
  } catch (error) {
    console.error("Seed failed:", error);
    return NextResponse.json({ error: "Failed to seed data" }, { status: 500 });
  }
}
