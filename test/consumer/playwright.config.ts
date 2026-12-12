import { defineConfig } from "@playwright/test";
import playground from "../../playwright.config";

const baseURL = "http://127.0.0.1:4174";
const dev = process.env.COURSE_TEST_MODE === "dev";
export default defineConfig({
  ...playground,
  testDir: ".",
  timeout: dev ? 120_000 : 30_000,
  expect: { timeout: dev ? 20_000 : 5_000 },
  use: { ...playground.use, baseURL },
  webServer: {
    cwd: process.env.COURSE_TEST_APP,
    command: dev ? "pnpm dev --host 127.0.0.1 --port 4174" : "node .output/server/index.mjs",
    env: { NITRO_HOST: "127.0.0.1", NITRO_PORT: "4174" },
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000
  }
});
