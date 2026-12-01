/** @type {import('next').NextConfig} */


const nextConfig = {
  // output: 'export',
  images: {
    unoptimized: true,
  },
  // trailingSlash: true,
  // No Next.js badge in the corner, even on the local preview.
  devIndicators: false,
  // Basic security headers on every page. No Content-Security-Policy yet: the site loads
  // TradingView, Stripe and Supabase, and a strict policy needs its own test pass first.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
