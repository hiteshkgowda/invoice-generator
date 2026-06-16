import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Empty turbopack config silences the Turbopack/webpack mismatch warning in Next 16
  turbopack: {},
};

export default nextConfig;
