import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

import { expectScreenshot } from './support/screenshot';

/** 320px entsprechen 400 % Zoom bei 1280px (WCAG 1.4.10). */
const WIDTHS = [1280, 768, 320];

const options = (page: Page) => page.locator('.option-grid').getByRole('checkbox');

const submitWithKeyboard = async (page: Page) => {
	await page.getByRole('button', { name: 'Anforderungskatalog erstellen' }).press('Enter');
	await expect(page.getByRole('link', { name: 'Bitte wählen Sie mindestens eine Art aus.' })).toBeFocused();
};

const STATES: Record<string, (page: Page) => Promise<void>> = {
	ausgangszustand: async () => {},
	'alles-ausgewaehlt': async (page) => {
		for (const option of await options(page).all()) await option.check();
		await expect(options(page).and(page.locator(':checked'))).toHaveCount(await options(page).count());
	},
	'mit-erlaeuterungen': async (page) => {
		for (const toggle of await page.getByRole('checkbox', { name: 'Erläuterungen zur Auswahl anzeigen' }).all()) await toggle.check();
		await expect(page.getByText('Jede Art von Dokumenten')).toBeVisible();
		await expect(page.getByText('Biometrie ist die Verwendung')).toBeVisible();
	},
	tastaturfokus: async (page) => {
		await page.getByRole('checkbox', { name: 'Website/Webanwendung' }).press('Tab');
		// Die App setzt den Fokus 500ms nach dem Laden auf die Erläuterungen, aber nur, wenn er noch nirgends steht.
		await page.waitForTimeout(600);
		await expect(page.getByRole('checkbox', { name: 'Dokument', exact: true })).toBeFocused();
	},
	'fehler-art': submitWithKeyboard,
	'fehler-art-und-eigenschaft': async (page) => {
		await page.getByRole('checkbox', { name: 'Basisfunktionalität' }).uncheck();
		await submitWithKeyboard(page);
		await expect(page.getByRole('navigation', { name: 'Fehlerliste' }).getByRole('link')).toHaveCount(2);
	},
};

test.use({ contextOptions: { reducedMotion: 'reduce' } });

for (const width of WIDTHS) {
	for (const [state, prepare] of Object.entries(STATES)) {
		test(`Formular ${state} bei ${width}px ist barrierefrei und sieht aus wie erwartet`, async ({ page }) => {
			await page.setViewportSize({ width, height: 900 });
			await page.goto('/');
			await expect(options(page).first()).toBeVisible();
			await prepare(page);
			// Sonst hebt der Mauszeiger zufällig ein Feld hervor.
			await page.mouse.move(0, 0);

			// Alle Regeln, auch Best Practices.
			const { violations } = await new AxeBuilder({ page }).analyze();
			expect(violations.map(({ id, help, nodes }) => ({ id, help, targets: nodes.map(({ target }) => target.join(' ')) }))).toEqual([]);

			expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
			await expectScreenshot(page.locator('kol-form'), `${state}-${width}.png`);
		});
	}
}
