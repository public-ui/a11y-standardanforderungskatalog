import { expect, test } from './support/test';

/**
 * Bekannte Fehler, deterministisch reproduziert.
 * `test.fail()` = Test wird als „erwartet fehlschlagend" geführt. Sobald der Fehler behoben ist,
 * meldet Playwright den Test als unerwartet bestanden – dann `test.fail()` entfernen.
 */
test.describe('Bekannte Fehler', () => {
	test('Deep-Link auf die Ergebnisliste: langsam ladende Konfiguration führt zu leerer Liste', async ({ app, page, katalogXlsx }) => {
		test.fail(true, 'Router-Loader läuft vor configurationService.init() (App.tsx: createHashRouter auf Modulebene)');

		// Konfiguration verzögert ausliefern, die Excel ohne das Warten der Standard-Fixture sofort.
		await page.route('**/config/kindOptions.json', async (route) => {
			await new Promise((resolve) => setTimeout(resolve, 1500));
			await route.continue();
		});
		await page.unroute('**/config/katalog.xlsx');
		await page.route('**/config/katalog.xlsx', (route) => route.fulfill({ status: 200, body: katalogXlsx }));

		await page.goto('./#/results?kind=hardware&prop=basics');
		// Nicht auf den Fokus warten: Der Fokus-Timer läuft hier vor dem ersten Rendern ab.
		await expect(app.backButton).toBeVisible();
		await app.waitForHydration();

		expect(await app.resultTitles()).toEqual(['Fx-07 Hardware-Bedienelemente']);
	});
});
