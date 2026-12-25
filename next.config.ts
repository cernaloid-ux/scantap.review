import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/admin/analytics": ["./public/fonts/*.ttf"],
    "/api/admin/batches": ["./public/fonts/*.ttf"],
  },
  webpack(config) {
    // Apply the same Tailwind v4 loader for local --webpack builds.
    config.module.rules.unshift({
      test: /globals\.css$/,
      enforce: "pre",
      loader: "@tailwindcss/turbopack",
    });
    return config;
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "X-DNS-Prefetch-Control",
            value: "off",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
