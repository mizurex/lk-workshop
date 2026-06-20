import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Demo: skip Next's image optimizer so ANY external host works
    // (composites, fal results, comify.one, lenskart, etc.) without allowlisting.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "static5.lenskart.com",
      },
      {
        protocol: "https",
        hostname: "static1.lenskart.com",
      },
      {
        protocol: "https",
        hostname: "comify-waba.s3.ap-south-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "assets.lenskart.com",
      },
      {
        protocol: "https",
        hostname: "genai-photoshoot-images.s3.ap-south-1.amazonaws.com",
      },
    ],
  },
};

export default nextConfig;
