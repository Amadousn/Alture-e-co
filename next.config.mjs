/** @type {import('next').NextConfig} */


const nextConfig = {
  // output: 'export',
  images: {
    unoptimized: true,
  },
  // trailingSlash: true,
  // No Next.js badge in the corner, even on the local preview.
  devIndicators: false,
  // Basic security headers on every page. The Content-Security-Policy is a first level:
  // no plugins, no foreign <base>, forms only to this site, no framing by other sites.
  // Script sources are not restricted yet (TradingView, Stripe and Supabase need a test pass).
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
          { key: "Content-Security-Policy", value: "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; upgrade-insecure-requests" },
        ],
      },
    ];
  },
};

export default nextConfig;
