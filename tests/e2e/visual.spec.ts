import AxeBuilder from '@axe-core/playwright';

import { expectScreenshot } from './support/screenshot';
import { AppPage, expect, test } from './support/test';

/**
 * Ergebnisliste bei 1280, 768 und 320 Pixel Breite (320px = 400 % Zoom, WCAG 1.4.10), wie form.spec.ts für das Formular:
 * axe mit allen Regeln, kein waagerechtes Scrollen, Bildvergleich der Inhaltskarte.
 * Bildvergleiche laufen nur unter Linux (CI) oder mit Docker, siehe support/screenshot.ts.
 */
const WIDTHS = [1280, 768, 320];

const SETUP = { kinds: ['web-site', 'documents', 'software-open'], props: ['basics', 'video', 'aaa'] };

const STATES: Record<string, (app: AppPage) => Promise<void>> = {
	'ergebnisliste-zugeklappt': async () => {},
	'ergebnisliste-ausgeklappt': (app) => app.expandAll(),
};

for (const width of WIDTHS) {
	for (const [state, prepare] of Object.entries(STATES)) {
		test(`${state} bei ${width}px ist barrierefrei und sieht aus wie erwartet`, async ({ app, page }) => {
			await page.setViewportSize({ width, height: 900 });
			await app.gotoResults(SETUP);
			await prepare(app);
			await page.mouse.move(0, 0);

			const { violations } = await new AxeBuilder({ page }).analyze();
			expect(violations.map(({ id, help, nodes }) => ({ id, help, targets: nodes.map(({ target }) => target.join(' ')) }))).toEqual([]);

			expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
			await expectScreenshot(app.mainCard, `${state}-${width}.png`);
		});
	}
}
