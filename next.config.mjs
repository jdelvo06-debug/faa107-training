function supabaseConnectSources() {
  const value = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!value || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return [];

  const url = new URL(value);
  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if ((url.protocol !== "https:" && !(loopback && url.protocol === "http:"))
    || !/^(?:[a-z0-9.-]+|\[[a-f0-9:.]+\])$/.test(url.hostname)
    || url.username || url.password) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL must use HTTPS or loopback HTTP.");
  }

  const realtimeProtocol = url.protocol === "https:" ? "wss:" : "ws:";
  return [url.origin, `${realtimeProtocol}//${url.host}`];
}

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  // Next.js emits inline bootstrap scripts. This baseline does not prevent all script injection.
  "script-src 'self' 'unsafe-inline'",
  // Tailwind/React components use inline style attributes in the current app.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  ["connect-src 'self'", ...supabaseConnectSources()].join(" "),
  "font-src 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  {
    // Development uses eval/HMR; enforce the policy on production builds.
    key: process.env.NODE_ENV === "development" ? "Content-Security-Policy-Report-Only" : "Content-Security-Policy",
    value: contentSecurityPolicy,
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  { key: "X-Frame-Options", value: "DENY" },
];

const serviceWorkerHeaders = [
  { key: "Content-Type", value: "application/javascript; charset=utf-8" },
  { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  async rewrites() {
    return [{
      source: "/images/charts/airport-beacons.png",
      destination: "/images/charts/obstacle-symbols.png",
    }];
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: serviceWorkerHeaders,
      },
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      ...["/auth/:path*", "/login", "/signup"].map((source) => ({
        source,
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      })),
    ];
  },
};

export default nextConfig;
