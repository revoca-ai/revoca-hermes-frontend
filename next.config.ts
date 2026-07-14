import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "standalone",
  // Served at the root of its own subdomain (hermes.revocaai.xyz) — no basePath.
};

export default nextConfig;
