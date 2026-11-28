import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["bcryptjs", "@prisma/client"],
  experimental: {
    // Shared hosting (Hostinger) caps processes/threads per account; Next.js
    // otherwise starts one build worker per CPU and the build aborts.
    cpus: 1,
    staticGenerationMaxConcurrency: 2,
  },
};

export default nextConfig;
