import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "standalone",
  basePath: "/hermes",
  async redirects() {
    return [
      // Root of the app server isn't a page — send it to the basePath.
      { source: "/", destination: "/hermes", basePath: false, permanent: false },
    ];
  },
};

export default nextConfig;
