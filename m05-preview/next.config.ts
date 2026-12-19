import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /*
   * Cache Components dimatikan untuk demo M05 karena seluruh halaman admin
   * bersifat request-time (cookie sesi + data in-memory). Jika modul ini
   * digabung ke aplikasi yang mengaktifkan cacheComponents, bungkus bagian
   * dinamis dengan <Suspense>.
   */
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
