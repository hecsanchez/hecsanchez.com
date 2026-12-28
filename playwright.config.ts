import { defineConfig } from '@playwright/test';

const draftPort = Number(process.env.PLAYWRIGHT_DRAFT_PORT ?? 4321);
const publishedPort = Number(process.env.PLAYWRIGHT_PUBLISHED_PORT ?? 4322);
if (![draftPort, publishedPort].every(port => Number.isInteger(port) && port > 0 && port < 65536) || draftPort === publishedPort) throw new Error('Use two distinct valid Playwright server ports.');

export default defineConfig({
  testDir: './tests/browser',
  outputDir: './.context/test-results',
  workers: 1,
  reporter: 'list',
  use: { baseURL: process.env.AI_REVIEW_URL ?? `http://127.0.0.1:${draftPort}`, headless: true },
  projects: [
    { name: 'draft', testIgnore: '**/published.spec.ts' },
    { name: 'published', testMatch: '**/published.spec.ts', use: { baseURL: `http://127.0.0.1:${publishedPort}` } },
  ],
  webServer: [{
    command: `npm run dev -- --host 127.0.0.1 --port ${draftPort}`,
    url: `http://127.0.0.1:${draftPort}`,
    reuseExistingServer: !process.env.CI,
    env: { SIGNUPS_INTEGRATION_VERIFIED: '' },
  }, {
    command: `npm run dev -- --host 127.0.0.1 --port ${publishedPort}`,
    url: `http://127.0.0.1:${publishedPort}`,
    reuseExistingServer: !process.env.CI,
    env: { SIGNUPS_WORKER_URL: 'https://hecsanchez-signups.hi-d43.workers.dev', SIGNUPS_SERVICE_TOKEN: 'fictional-browser-test-token-only-12345',
      SIGNUPS_NEWSLETTER_PROVIDER: 'resend', SIGNUPS_PRIVACY_VERSION: '2026-11-05-v1', SIGNUPS_INTEGRATION_VERIFIED: 'true' },
  }],
});