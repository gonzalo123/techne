import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:8272/techne/";
export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60000,
  expect: { timeout: 15000 },
  workers: 1,
  use: {
    baseURL,
    browserName: "chromium",
    viewport: { width: 1366, height: 768 },
  },
  webServer: { command: "python3 tests/e2e/serve.py", url: baseURL },
});
