import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:8792';
export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: { baseURL },
  webServer: {
    cwd: 'apps/server',
    command: 'npx wrangler d1 migrations apply synapsenotes-db --local --persist-to .wrangler/e2e && ' +
      'npx wrangler dev --local --persist-to .wrangler/e2e --port 8792 --show-interactive-dev-session=false',
    url: baseURL,
    timeout: 90000
  }
});
