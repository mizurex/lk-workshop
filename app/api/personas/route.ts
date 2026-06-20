import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await getDb();
    const personas = await db
      .collection("lk-personas")
      .find({}, {
        projection: {
          personaId: 1,
          name: 1,
          label: 1,
          initial: 1,
          bgColor: 1,
          textColor: 1,
          description: 1,
          ageGroup: 1,
          gender: 1,
          userType: 1,
          theme: 1,
          preferences: 1,
          banners: 1,
          videos: 1,
          trustBadges: 1,
          sections: 1,
        },
      })
      .sort({ personaId: 1 })
      .toArray();

    return NextResponse.json(personas);
  } catch (error) {
    console.error("Failed to fetch personas:", error);
    return NextResponse.json(
      { error: "Failed to fetch personas" },
      { status: 500 }
    );
  }
}
