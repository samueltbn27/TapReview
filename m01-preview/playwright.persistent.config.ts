import { defineConfig } from "@playwright/test";

import { appOrigin as origin, localTestTargets } from "./persistent-tests/local-target";

localTestTargets();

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
