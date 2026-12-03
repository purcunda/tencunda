import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // AVIF first (smallest at equal quality), WebP as fallback
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85],
    deviceSizes: [640, 750, 828, 1080, 1200, 1600, 1920, 2560],
    minimumCacheTTL: 60 * 60 * 24 * 365,
  },
  async redirects() {
    return [
      { source: "/tr/anasayfa", destination: "/tr", permanent: true },
      { source: "/homepage", destination: "/", permanent: true },
      { source: "/en", destination: "/", permanent: true },
      // English has no prefix; /en/… is only the internal rewrite target
      { source: "/en/:path*", destination: "/:path*", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/uploads/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
