/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Put each page's title and description in its head for everyone. Next otherwise sends them late, where
  // some search and AI crawlers don't look.
  htmlLimitedBots: /.*/,
  async redirects() {
    return [
      // The retainer is now part of the pricing page.
      { source: "/retainer", destination: "/pricing#retainer", permanent: false },
      // Browsers and crawlers that ask for the old icon path.
      { source: "/favicon.ico", destination: "/icon.svg", permanent: false },
    ];
  },
  async headers() {
    // Only the live site is for search engines. A preview is reachable by anyone with its link, so it says so.
    const preview = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production";
    return [
      ...(preview ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }] : []),
      // The example sites (public/e) are shown inside this site's own pages, and nowhere else.
      { source: "/e/:path*", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; form-action 'none'" }, { key: "X-Robots-Tag", value: "noindex" }, { key: "X-Content-Type-Options", value: "nosniff" }] },
      {
        source: "/((?!e/).*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self' https://checkout.stripe.com" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
