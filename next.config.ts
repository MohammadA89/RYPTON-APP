import type { NextConfig } from "next";

const engineOrigin =
  process.env.RYPTON_ENGINE_ORIGIN?.replace(/\/+$/, "") || "http://127.0.0.1:8787";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [
      {
        source: "/v1/:path*",
        destination: `${engineOrigin}/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
