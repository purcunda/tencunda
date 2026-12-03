import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/tr/anasayfa", destination: "/tr", permanent: true },
      { source: "/homepage", destination: "/", permanent: true },
      { source: "/en", destination: "/", permanent: true },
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
