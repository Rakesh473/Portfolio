import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  outputFileTracingIncludes: { "/*": ["./content/site.json"], "/media/**": ["./content/media/*"] },
  outputFileTracingExcludes: { "/**": ["./.portfolio-admin/**/*"] },
  turbopack: { root: process.cwd() },
};
export default nextConfig;
