import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The end-to-end tests build into their own folder, so they never touch or reuse `.next`.
  distDir: process.env.NEXT_DIST_DIR || '.next',
};

export default nextConfig;
