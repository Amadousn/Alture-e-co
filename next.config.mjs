/** @type {import('next').NextConfig} */


const dev = process.env.NODE_ENV !== "production";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""} https://s3.tradingview.com https://*.tradingview.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "media-src 'self' data: blob:",
  "worker-src 'self' blob:",
  `connect-src 'self' https://*.supabase.co wss://*.supabase.co wss://stream.bybit.com https://*.tradingview.com${dev ? " ws:" : ""}`,
  "frame-src https://*.tradingview.com https://*.tradingview-widget.com https://www.youtube.com https://www.youtube-nocookie.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  // Live site only: on http://localhost, Safari would load every file over https and break the page.
  ...(dev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const nextConfig = {
  // output: 'export',
  images: {
    unoptimized: true,
  },
  // trailingSlash: true,
  // No Next.js badge in the corner, even on the local preview.
  devIndicators: false,
  // Security headers on every page. The Content-Security-Policy lists every outside source
  // the site really uses: TradingView (charts), YouTube (live TV), Supabase (accounts),
  // Bybit (public order-flow stream). Stripe is a full-page redirect, so it needs no entry.
  // Next.js needs inline scripts; dev mode also needs eval.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          ...(dev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
          { key: "Content-Security-Policy", value: csp },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
        ],
      },
    ];
  },
};

export default nextConfig;
