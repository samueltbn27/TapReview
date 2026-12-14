import { defineConfig } from "@playwright/test";

const mockURL = "http://127.0.0.1:3141";
const contractOrigin = process.env.TAPREVIEW_CONTRACT_BASE_URL;
if (contractOrigin) {
  const target = new URL(contractOrigin);
  if (!["http:", "https:"].includes(target.protocol) ||
      !["localhost", "127.0.0.1", "[::1]"].includes(target.hostname) ||
      target.href !== `${target.origin}/`) {
    throw new Error("TAPREVIEW_CONTRACT_BASE_URL harus berupa origin HTTP(S) loopback.");
  }
}

export default defineConfig({
  testDir: "./tests",
  testMatch: contractOrigin ? "**/*.contract.spec.ts" : "**/*.spec.ts",
  fullyParallel: true,
  workers: 2,
  timeout: 35_000,
  use: { baseURL: contractOrigin ?? mockURL, channel: "chrome", trace: "retain-on-failure" },
  webServer: contractOrigin ? undefined : {
    command: "npm run start -- --port 3141",
    url: `${mockURL}/f/demo-dine-in`,
    env: { TAPREVIEW_MOCK: "1", NEXT_TELEMETRY_DISABLED: "1" },
    timeout: 60_000,
  },
});
