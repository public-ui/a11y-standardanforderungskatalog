import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'allow' });

test('startet nach dem ersten Besuch auch ohne Netz', async ({ context, page }) => {
	await page.goto('/');
	await page.evaluate(() => navigator.serviceWorker.ready);
	await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
	// Erst jetzt laufen Konfiguration und Texte über den Service Worker und landen im Cache.
	await page.reload();
	const button = page.getByRole('button', { name: 'Anforderungskatalog erstellen' });
	await expect(button).toBeVisible();

	await context.setOffline(true);
	await page.reload();
	await expect(button).toBeVisible();
});
