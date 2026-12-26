import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // STUDENT_DEMO=on opens the student pages with sample data. Read once, when the site is built.
  env: { STUDENT_DEMO: process.env.STUDENT_DEMO === "on" ? "on" : "off" },
  cacheComponents: true,
  partialPrefetching: true,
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
