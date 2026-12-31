import type { NextConfig } from "next";

const backendOrigin = process.env.SIMADIN_API_ORIGIN?.trim().replace(/\/+$/, "");

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    if (!backendOrigin) return [];

    return [
      { source: "/backend-api/:path*", destination: `${backendOrigin}/api/v1/:path*` },
      { source: "/backend-sanctum/:path*", destination: `${backendOrigin}/sanctum/:path*` },
    ];
  },
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
