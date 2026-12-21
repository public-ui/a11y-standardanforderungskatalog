import { expect, test } from './support/test';

/**
 * Visuelle Regression (@visual): Ganzseiten-Screenshots auf Desktop und Mobil.
 * Screenshots sind plattformabhängig (Schriften/Rendering) und liegen je Plattform vor.
 * Die Versionsnummer im Footer wird maskiert.
 */

test.describe('Visuelle Regression @visual', () => {
	const shoot = async (page: import('@playwright/test').Page, name: string) => {
		await expect(page).toHaveScreenshot(name, {
			fullPage: true,
			mask: [page.getByText(/^Version \d+\.\d+\.\d+$/)],
		});
	};

	test('Auswahl – Ausgangszustand', async ({ app, page }) => {
		await app.gotoConfigurator();
		await shoot(page, 'configurator-default.png');
	});

	test('Auswahl – Hinweise eingeblendet und Auswahl getroffen', async ({ app, page }) => {
		await app.gotoConfigurator();
		const switches = page.getByRole('checkbox', { name: 'Erläuterungen zur Auswahl anzeigen' });
		await switches.nth(0).click();
		await switches.nth(1).click();
		await app.toggle('Website/Webanwendung');
		await app.toggle('Dokument');
		await app.toggle('Video');
		await app.toggle('Höchstmögliches Maß');
		await page.getByText('Erläuterungen', { exact: true }).click();
		await page.mouse.move(0, 0);
		await shoot(page, 'configurator-hints-selection.png');
	});

	test('Auswahl – Fehlerzustand', async ({ app, page }) => {
		await app.gotoConfigurator();
		await app.toggle('Basisfunktionalität');
		await app.submitButton.click();
		await expect(app.errorAlert).toBeFocused();
		await page.mouse.move(0, 0);
		await shoot(page, 'configurator-errors.png');
	});

	test('Ergebnisliste – zugeklappt', async ({ app, page }) => {
		await app.gotoResults({ kinds: ['web-site', 'documents', 'software-open'], props: ['basics', 'video', 'aaa'] });
		await shoot(page, 'results-collapsed.png');
	});

	test('Ergebnisliste – ausgeklappt', async ({ app, page }) => {
		await app.gotoResults({ kinds: ['web-site', 'documents', 'software-open'], props: ['basics', 'video', 'aaa'] });
		await app.expandAll();
		await page.mouse.move(0, 0);
		await shoot(page, 'results-expanded.png');
	});
});
