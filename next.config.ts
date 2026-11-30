import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  staticPageGenerationTimeout: 180,
  async headers() {
    return [
      {
        // Prevent the old penalized subdomain from indexing or causing duplicate content
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "info-edu-cv.vercel.app",
          },
        ],
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
