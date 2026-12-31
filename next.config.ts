import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
