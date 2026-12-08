import type { NextConfig } from "next";

/**
 * Static export for GitHub Pages: `NEXT_PUBLIC_STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/bealthy`.
 * Server-only parts (API routes, proxy, catch-all 404) are removed first by scripts/prepare-static.mjs,
 * and the site runs in demo mode. See docs/DEPLOYMENT.md → GitHub Pages.
 */
const isStatic = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const nextConfig: NextConfig = {
  // Not yet supported together with `output: "export"`, so the static build turns them off.
  cacheComponents: !isStatic,
  partialPrefetching: !isStatic,
  ...(isStatic ? { output: "export" as const, basePath, trailingSlash: true, images: { unoptimized: true } } : {}),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
