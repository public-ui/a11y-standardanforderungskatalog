import { defineConfig, devices } from '@playwright/test';

import packageJson from './package.json' with { type: 'json' };

const PORT = 4173;
const DOCKER_PORT = 4174;
/** Browser im Linux-Container: Schriften werden je Betriebssystem anders gezeichnet, die Bilder entsprechen so der CI. */
const useDocker = !!process.env.PLAYWRIGHT_DOCKER;
const version = packageJson.devDependencies['@playwright/test'];

export default defineConfig({
	testDir: 'tests/e2e',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	reporter: [['list'], ['html', { open: 'never' }]],
	// Text-Snapshots (JSON, CSV, HTML, ARIA) je Testdatei, Screenshots gemeinsam unter __screenshots__.
	snapshotPathTemplate: '{testDir}/__snapshots__/{testFilePath}/{arg}{ext}',
	expect: { toHaveScreenshot: { pathTemplate: '{testDir}/__screenshots__/{arg}{ext}' } },
	ignoreSnapshots: process.platform !== 'linux' && !useDocker,
	use: {
		baseURL: `http://localhost:${PORT}`,
		trace: 'retain-on-failure',
		connectOptions: useDocker ? { wsEndpoint: `ws://localhost:${DOCKER_PORT}/`, exposeNetwork: '<loopback>' } : undefined,
	},
	projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
	webServer: [
		{
			command: `pnpm build && pnpm preview --port ${PORT} --strictPort`,
			port: PORT,
			reuseExistingServer: false,
		},
		...(useDocker
			? [
					{
						command: `docker run --rm --init --ipc=host -p ${DOCKER_PORT}:${DOCKER_PORT} mcr.microsoft.com/playwright:v${version}-noble npx -y playwright@${version} run-server --port ${DOCKER_PORT} --host 0.0.0.0`,
						url: `http://localhost:${DOCKER_PORT}/`,
						timeout: 300_000,
						gracefulShutdown: { signal: 'SIGTERM' as const, timeout: 10_000 },
					},
				]
			: []),
	],
});
