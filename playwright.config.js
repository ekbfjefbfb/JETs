const { defineConfig } = require('@playwright/test');

// Puerto único por ejecución: dos suites concurrentes ya no comparten
// servidor ni se pisan los resultados. Los workers lo heredan por entorno.
const port = Number(process.env.JET_LANDING_PORT) || 4173 + (process.pid % 400);
process.env.JET_LANDING_PORT = String(port);
const baseURL = `http://127.0.0.1:${port}`;

module.exports = defineConfig({
  testDir: './tests',
  timeout: 90_000,
  expect: {
    timeout: 10_000,
  },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
  ],
  use: {
    baseURL,
    headless: true,
    locale: 'es-ES',
    trace: 'off',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  webServer: {
    command: 'node tests/server.js',
    url: baseURL,
    env: { ...process.env, PORT: String(port) },
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
});
