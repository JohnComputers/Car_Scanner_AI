import type { NextConfig } from "next";

// Static export for GitHub Pages (no server, no API routes, no middleware).
// basePath/assetPrefix are injected at build time from the repo name by the
// GitHub Actions workflow (NEXT_PUBLIC_BASE_PATH=/<repo>). For a user/org root
// site (<user>.github.io) or a custom domain, leave NEXT_PUBLIC_BASE_PATH unset.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  basePath: basePath || undefined,
  assetPrefix: basePath || undefined,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
