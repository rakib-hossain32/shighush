import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Smaller responses on slow mobile connections; Vercel also compresses at
  // the edge, this keeps self-hosted `next start` equally light.
  compress: true,
  poweredByHeader: false,
  images: {
    // No raster images ship today; when evidence/hero photos arrive, serve
    // modern formats first so mobile payloads stay small.
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    serverActions: {
      // Evidence uploads send one file (max 10 MB) per Server Action call;
      // the default 1 MB action body limit would reject every real file.
      // 12 MB leaves room for multipart overhead. Per-file type/size is
      // still validated in the action itself.
      bodySizeLimit: "12mb",
    },
  },
};

export default nextConfig;
