import type { NextConfig } from "next";
import imageWidths from "./src/lib/image-widths.json";

const dev = process.env.NODE_ENV !== "production";

/**
 * Header keamanan semua halaman. CSP tanpa nonce (nonce membuat halaman dinamis → situs tidak lagi statis),
 * jadi skrip inline Next tetap diizinkan. Formulir kontak tidak mengirim ke server: ia membuka WhatsApp/email.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${dev ? " ws: http://localhost:*" : ""}`,
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  ...(dev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  ...(dev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Situs punya dua root layout (per bahasa) → 404 global.
  experimental: { globalNotFound: true, agentUpgrade: "security" },
  partialPrefetching: true,
  poweredByHeader: false,
  // Varian dibuat sharp saat build (scripts/images.mjs), bukan oleh Image Optimization Vercel (kuota terbatas).
  images: { loader: "custom", loaderFile: "./src/lib/image-loader.ts", ...imageWidths },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/_img/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
