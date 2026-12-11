import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      // the paintings: cached a day, then refreshed in the background for a week. Not
      // "immutable": these files get replaced under the same names, and a year-long
      // cache would keep serving the old ones. Production only, so dev never goes stale.
      ...(process.env.NODE_ENV === "production"
        ? ["/ink/:file*", "/shots/:file*", "/audio/:file*"].map((source) => ({
            source,
            headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
          }))
        : []),
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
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
