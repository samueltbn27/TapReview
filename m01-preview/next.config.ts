import type { NextConfig } from "next";

function readPublicApiOrigin() {
  const value = process.env.TAPREVIEW_PUBLIC_API_ORIGIN;
  if (!value) return undefined;

  const url = new URL(value);
  const localHttp = url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if ((!localHttp && url.protocol !== "https:") || url.href !== `${url.origin}/`) {
    throw new Error("TAPREVIEW_PUBLIC_API_ORIGIN harus berupa origin HTTPS atau HTTP loopback.");
  }
  return url.origin;
}

const publicEndpoints = ["/api/v1/public/access-points/:token", "/api/v1/public/feedback"];

const config: NextConfig = {
  async rewrites() {
    const origin = readPublicApiOrigin();
    const beforeFiles = origin
      ? publicEndpoints.map((source) => ({ source, destination: `${origin}${source}` }))
      : [];
    return { beforeFiles, afterFiles: [], fallback: [] };
  },
};

export default config;
