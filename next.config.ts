import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  staticPageGenerationTimeout: 180,
  async redirects() {
    return [
      {
        // Consolidate old Vercel subdomain to canonical domain via 308 permanent redirect
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "info-edu-cv.vercel.app",
          },
        ],
        destination: "https://infoeducv.vercel.app/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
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
