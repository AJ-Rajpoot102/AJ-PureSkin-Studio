import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This is a standalone template. Do not infer a parent folder's lockfile.
  turbopack: { root: process.cwd() },
};

export default nextConfig;
