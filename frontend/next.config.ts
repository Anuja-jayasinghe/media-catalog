import type { NextConfig } from "next";

// Archive edition: a fully static export for GitHub Pages. Served under /media-catalog/.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  devIndicators: false,
  output: "export",
  basePath,
  images: { unoptimized: true },
};

export default nextConfig;
