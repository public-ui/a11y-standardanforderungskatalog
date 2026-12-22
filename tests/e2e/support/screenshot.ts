import { expect, type Locator } from '@playwright/test';

/**
 * Schriften werden je Betriebssystem anders gezeichnet. Bilder vergleichen wir deshalb nur unter Linux (CI) oder mit dem
 * Browser im Docker-Container (`pnpm test:e2e:docker`). Text-Snapshots laufen überall.
 */
const comparesScreenshots = process.platform === 'linux' || !!process.env.PLAYWRIGHT_DOCKER;

export const expectScreenshot = async (locator: Locator, name: string) => {
	if (comparesScreenshots) {
		await expect(locator).toHaveScreenshot(name);
	}
};
