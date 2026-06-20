import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const personaId = parseInt(searchParams.get("persona") || "1");

    const db = await getDb();

    // Get the persona to find the linked userId
    const persona = await db
      .collection("lk-personas")
      .findOne({ personaId });

    if (!persona) {
      return NextResponse.json(
        { error: "Persona not found" },
        { status: 404 }
      );
    }

    // Fetch the user's recommendation doc
    const recDoc = await db.collection("lk-workshop").findOne({
      userId: persona.userId,
      "recommendations.0": { $exists: true },
    });

    if (!recDoc || !Array.isArray(recDoc.recommendations)) {
      return NextResponse.json({ products: [], persona });
    }

    // Sort by personalization score (descending)
    const products = recDoc.recommendations
      .sort(
        (a: Record<string, number>, b: Record<string, number>) =>
          (b.personalizationScore || b.score || 0) -
          (a.personalizationScore || a.score || 0)
      )
      .map((rec: Record<string, unknown>, idx: number) => ({
        id: idx + 1,
        sku: rec.sku,
        brand: rec.brand_name,
        name: rec.name || rec.short_description || "",
        category: rec.category,
        classification: rec.classification,
        price: rec.price,
        goldPrice: rec.goldPrice,
        rating: rec.rating,
        reviewCount: rec.review_count,
        image: rec.imageHigherRes || rec.image,
        imageThumbnail: rec.image,
        productUrl: rec.product_url,
        gender: rec.gender,
        frameShape: rec.frame_shape || null,
        frameSize: rec.frame_size || null,
        frameColor: rec.frame_color || null,
        frameMaterial: rec.frame_material || null,
        isBestSeller: rec.isBestSeller || false,
        colorVariants: rec.colorVariants || [],
        offer: rec.offer || null,
        score: rec.personalizationScore || rec.score || 0,
        collection: rec.collection || null,
      }));

    return NextResponse.json({
      products,
      persona: {
        personaId: persona.personaId,
        name: persona.name,
        label: persona.label,
        preferences: persona.preferences,
        banners: persona.banners || [],
      },
    });
  } catch (error) {
    console.error("Failed to fetch products:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}
