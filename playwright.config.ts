import { defineConfig, devices } from '@playwright/test'

const naCi = process.env['CI'] !== undefined

export default defineConfig({
  testDir: 'jornadas',
  fullyParallel: true,
  forbidOnly: naCi,
  reporter: 'line',
  use: {
    baseURL: 'http://localhost:4173/remu/',
    channel: 'chrome',
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    trace: 'retain-on-failure',
    reducedMotion: 'reduce',
  },
  projects: [
    { name: 'celular', use: { ...devices['Pixel 7'], channel: 'chrome' } },
    { name: 'desktop', use: { viewport: { width: 1280, height: 900 }, colorScheme: 'dark' } },
  ],
  webServer: { command: 'pnpm preview', url: 'http://localhost:4173/remu/', reuseExistingServer: false },
})
