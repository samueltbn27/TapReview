import { defineConfig } from "@playwright/test";

const origin = "http://127.0.0.1:3143";
const supabase = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://invalid.test");
if (supabase.origin !== "http://127.0.0.1:55321" || !process.env.TAPREVIEW_TEST_DATABASE_URL) {
  throw new Error("Tes Gate 03 memerlukan stack TapReview lokal pada port 55321 dan URL DB uji lokal.");
}

export default defineConfig({
  testDir: "./persistent-tests",
  fullyParallel: false,
  workers: 1,
  timeout: 90_000,
  outputDir: "test-results/persistent",
  use: { baseURL: origin, channel: "chrome", trace: "off" },
  webServer: {
    command: "npm run start -- --port 3143",
    url: `${origin}/login`,
    timeout: 45_000,
    env: { TAPREVIEW_MOCK: "0", TAPREVIEW_SITE_URL: origin, TAPREVIEW_SUBSCRIPTION_PREVIEW: "1" },
  },
});
