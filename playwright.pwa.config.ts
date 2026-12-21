import { defineConfig } from '@playwright/test';
import baseConfig from './playwright.config';

const PORT = 4174;

/** Prüft den optionalen PWA-Build. Eigene Konfiguration, weil Vite pro Projekt nur einen Vorschau-Server zulässt. */
export default defineConfig({
	...baseConfig,
	testDir: 'tests/pwa',
	use: { ...baseConfig.use, baseURL: `http://localhost:${PORT}` },
	webServer: {
		command: `pnpm build:pwa && pnpm preview --outDir dist-pwa --port ${PORT} --strictPort`,
		port: PORT,
		reuseExistingServer: false,
	},
});
