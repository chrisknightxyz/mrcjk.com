/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Put each page's title and description in its head for everyone. Next otherwise sends them late, where
  // some search and AI crawlers don't look.
  htmlLimitedBots: /.*/,
  async redirects() {
    return [
      // The start flow is a modal on the homepage; the query (need, services) carries over.
      { source: "/start", destination: "/?start=1", permanent: false },
      // Browsers and crawlers that ask for the old icon path.
      { source: "/favicon.ico", destination: "/icon.svg", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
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
