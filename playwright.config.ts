import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.E2E_PORT ?? 4321);
const BASE_URL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`;

/**
 * E2E-/Regressionstests für den Standardanforderungskatalog.
 *
 * - Getestet wird der Produktions-Build (dist/), ausgeliefert über einen minimalen statischen Server.
 *   `pnpm test:e2e` baut vorher; bei `E2E_BASE_URL` wird kein Server gestartet.
 * - Die Katalogdaten (config/katalog.xlsx) werden per Route-Interception aus einer
 *   deterministischen Fixture geliefert (tests/e2e/fixtures/katalog.ts).
 * - Snapshots: Text-/Export-/ARIA-Snapshots sind plattformunabhängig, Screenshots plattformabhängig.
 */
export default defineConfig({
	testDir: './tests/e2e',
	outputDir: './test-results',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
	timeout: 30_000,
	expect: {
		timeout: 10_000,
		toHaveScreenshot: {
			animations: 'disabled',
			caret: 'hide',
			maxDiffPixelRatio: 0.002,
			pathTemplate: '{testDir}/__screenshots__/{testFilePath}/{arg}-{projectName}-{platform}{ext}',
		},
	},
	snapshotPathTemplate: '{testDir}/__snapshots__/{testFilePath}/{arg}{ext}',
	use: {
		baseURL: BASE_URL,
		locale: 'de-DE',
		timezoneId: 'Europe/Berlin',
		serviceWorkers: 'block',
		reducedMotion: 'reduce',
		trace: 'off',
		screenshot: 'only-on-failure',
	},
	projects: [
		{
			name: 'desktop',
			use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } },
		},
		{
			// Mobile Darstellung: nur die visuellen Tests (Layout-Umbrüche, sm:-Breakpoints)
			name: 'mobile',
			use: { ...devices['Pixel 7'] },
			grep: /@visual/,
		},
	],
	webServer: process.env.E2E_BASE_URL
		? undefined
		: {
				command: `node tests/e2e/support/serve-dist.mjs dist`,
				env: { PORT: String(PORT) },
				url: BASE_URL,
				reuseExistingServer: !process.env.CI,
				timeout: 30_000,
			},
});
