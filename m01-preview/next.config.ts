import type { NextConfig } from "next";

function readPublicApiOrigin() {
  const value = process.env.TAPREVIEW_PUBLIC_API_ORIGIN;
  if (!value) return undefined;
  if (process.env.VERCEL_ENV) throw new Error("Pakai API satu origin pada Vercel.");

  const url = new URL(value);
  const localHttp = url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if ((!localHttp && url.protocol !== "https:") || url.href !== `${url.origin}/`) {
    throw new Error("TAPREVIEW_PUBLIC_API_ORIGIN harus berupa origin HTTPS atau HTTP loopback.");
  }
  return url.origin;
}

const publicEndpoints = ["/api/v1/public/access-points/:token", "/api/v1/public/feedback"];

const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.trim() || undefined;

const config: NextConfig = {
  ...(basePath ? { basePath } : {}),
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      ...["/login", "/register", "/auth/:path*", "/dashboard/:path*", "/admin/:path*", "/subscription/:path*"].map((source) => ({
        source, headers: [{ key: "Cache-Control", value: "private, no-store" }],
      })),
    ];
  },
  async rewrites() {
    const origin = readPublicApiOrigin();
    const beforeFiles = origin
      ? publicEndpoints.map((source) => ({ source, destination: `${origin}${source}` }))
      : [];
    return { beforeFiles, afterFiles: [], fallback: [] };
  },
};

export default config;
