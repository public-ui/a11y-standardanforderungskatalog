import { expect, test, type Page } from '@playwright/test';
import writeExcelFile from 'write-excel-file/node';

/** Der echte Katalog (config/katalog.xlsx) liegt nicht im Repository, daher wird er hier nachgebildet. */
const createCatalog = () => {
	const headers = [
		'Nr.',
		'Abschnitt',
		'Titel der Anforderung',
		'Anforderung',
		'WCAG-Abschnitt',
		'A, AA, AAA',
		'Umsetzungshilfe(n)',
		'Website / Web-Anw.',
		'Dokumente',
		'Basic',
	];
	const rows = [
		['1', '9.1.1', 'Nur Web', 'Text mit [Link](https://example.org)', '1.1.1', 'A', 'Hilfe', 'EN 301 549 9.1.1.1', '', 'x'],
		['2', '9.1.2', 'Web und Dokument', 'Zweite Anforderung', '1.2.1', 'AA', 'Hilfe', 'EN 301 549 9.1.2.1', 'EN 301 549 10.1.2.1', 'x'],
		['3', '10.1.3', 'Nur Dokument', 'Dritte Anforderung', '1.3.1', 'A', 'Hilfe', '', 'EN 301 549 10.1.3.1', 'x'],
	];
	const data = [headers, ...rows].map((row) => row.map((value) => ({ value, type: String })));
	return writeExcelFile(data, { sheet: 'DATEN' }).toBuffer();
};

/**
 * Der Build enthält nur die verwendeten Icons (vite/slim.ts). Liefert die gerenderten Icons, die in ihrer Schrift fehlen:
 * Der Browser zeichnet sie dann wie ein Zeichen, das es in keiner Schrift gibt.
 */
const findMissingIcons = (page: Page) =>
	page.evaluate(async () => {
		await document.fonts.ready;
		const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
		const draw = (font: string, char: string) => {
			context.clearRect(0, 0, 60, 60);
			context.font = `40px ${font}`;
			context.fillText(char, 5, 45);
			return context.getImageData(0, 0, 60, 60).data.join();
		};
		const UNASSIGNED = '\uf7fe';
		const rendered: string[] = [];
		const missing = new Set<string>();
		const visit = (root: Document | ShadowRoot) =>
			root.querySelectorAll('*').forEach((element) => {
				const { content, fontFamily } = getComputedStyle(element, '::before');
				const name = /kolicon-\w[\w-]*/.exec(element.getAttribute('class') ?? '')?.[0];
				if (name && content !== 'none') {
					rendered.push(name);
					const char = content.replace(/"/g, '');
					if (draw(fontFamily, char) === draw(fontFamily, UNASSIGNED)) missing.add(name);
				}
				if (element.shadowRoot) visit(element.shadowRoot);
			});
		visit(document);
		return { missing: [...missing], rendered: [...new Set(rendered)].sort() };
	});

test.beforeEach(async ({ page }) => {
	const body = await createCatalog();
	await page.route('**/config/katalog.xlsx', (route) => route.fulfill({ body }));
	await page.goto('/');
});

test('verwendet das KERN-Theme mit geladenen Schriften', async ({ page }) => {
	const button = page.getByRole('button', { name: 'Anforderungskatalog erstellen' });
	await expect(button).toBeVisible();
	// Bundes Sans liefert das Portal, ohne sie greift Fira Sans.
	await expect(button).toHaveCSS('font-family', /^"BundesSans Web", "Fira Sans", sans-serif$/);
	await expect(page.getByText('Bitte wählen Sie mindestens eine der folgenden Arten aus.')).toHaveCSS(
		'font-family',
		/^"BundesSans Web", "Fira Sans", sans-serif$/,
	);
	const fonts = () => page.evaluate(() => [...document.fonts].filter((font) => font.status === 'loaded').map((font) => font.family.replace(/["']/g, '')));
	await expect.poll(fonts).toEqual(expect.arrayContaining(['Fira Sans', 'material-symbols-subset']));
});

test('zeigt nur in angehakten Checkboxen ein Symbol', async ({ page }) => {
	const icon = (label: string) => page.locator('kol-input-checkbox', { hasText: label }).locator('.kol-checkbox__icon');
	await expect(icon('Basisfunktionalität')).toBeVisible();
	await expect(icon('Website/Webanwendung')).toBeHidden();
	await page.getByRole('checkbox', { name: 'Website/Webanwendung' }).check();
	await expect(icon('Website/Webanwendung')).toBeVisible();
});

test('enthält alle verwendeten Icons', async ({ page }) => {
	await page.getByRole('button', { name: 'Anforderungskatalog erstellen' }).click();
	await expect(page.locator('kol-alert')).toBeVisible();
	const start = await findMissingIcons(page);
	expect(start.rendered).toEqual(['kolicon-alert-error', 'kolicon-check', 'kolicon-chevron-right', 'kolicon-cross', 'kolicon-kolibri']);
	expect(start.missing).toEqual([]);

	await page.goto('/#/results?kind=web-site&prop=basics');
	await page.getByRole('checkbox', { name: 'Alle ausgeklappt' }).click();
	await expect(page.getByText('Zweite Anforderung')).toBeVisible();
	const results = await findMissingIcons(page);
	expect(results.rendered).toEqual(expect.arrayContaining(['kolicon-chevron-down', 'kolicon-link-external']));
	expect(results.missing).toEqual([]);
});

test('stellt aufeinanderfolgende Details untereinander dar', async ({ page }) => {
	await page.getByText('Anwendungsbeispiele', { exact: true }).click();
	const [first, second] = [/^Beispiel 1/, /^Beispiel 2/].map((name) => page.getByText(name));
	await expect(second).toBeVisible();
	await expect.poll(async () => (await second.boundingBox())!.y - (await first.boundingBox())!.y).toBeGreaterThan(20);
});

test('richtet Checkboxen einer Zeile trotz unterschiedlich langer Hinweise aus', async ({ page }) => {
	await page.getByRole('checkbox', { name: 'Erläuterungen zur Auswahl anzeigen' }).first().click();
	await expect(page.getByText('Jede Art von Dokumenten')).toBeVisible();
	// Bei 768px bricht „Mobile Anwendung (geschlossen)“ um.
	await page.setViewportSize({ width: 768, height: 1000 });
	for (const names of [
		['Website/Webanwendung', 'Dokument'],
		['Mobile Anwendung (offen)', 'Mobile Anwendung (geschlossen)'],
	]) {
		const [left, right] = names.map((name) => page.getByRole('checkbox', { name, exact: true }));
		// Wiederholt messen: Kurz nach dem Laden scrollt die Seite noch.
		await expect.poll(async () => (await left.boundingBox())!.y - (await right.boundingBox())!.y).toBe(0);
	}
});

test('fokussiert nach dem Absenden den ersten Fehler und springt von dort zum Feld', async ({ page }) => {
	await page.getByRole('checkbox', { name: 'Basisfunktionalität' }).uncheck();
	await page.getByRole('button', { name: 'Anforderungskatalog erstellen' }).click();
	await expect(page.locator('kol-alert').getByRole('link')).toHaveCount(2);
	await expect(page.getByRole('link', { name: 'Bitte wählen Sie mindestens eine Art aus.' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('checkbox', { name: 'Website/Webanwendung' })).toBeFocused();
});

test('filtert den Katalog, klappt Anforderungen auf und exportiert', async ({ page }) => {
	await page.getByRole('checkbox', { name: 'Website/Webanwendung' }).check();
	await page.getByRole('button', { name: 'Anforderungskatalog erstellen' }).click();

	await expect(page).toHaveURL(/#\/results\?kind=web-site&prop=basics$/);
	await expect(page.getByRole('heading', { name: 'Nur Web' })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Web und Dokument' })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Nur Dokument' })).toHaveCount(0);

	await page.getByRole('checkbox', { name: 'Alle ausgeklappt' }).click();
	await expect(page.getByText('Zweite Anforderung')).toBeVisible();

	// Ein Link im Fließtext darf die Zeile nicht höher machen als eine reine Textzeile (24px).
	const paragraph = page.getByRole('paragraph').filter({ has: page.getByRole('link', { name: 'Link' }) });
	await expect.poll(async () => (await paragraph.boundingBox())!.height).toBe(24);

	for (const [name, extension] of [
		['Als HTML-Dokument herunterladen', 'html'],
		['Als CSV-Dokument herunterladen', 'csv'],
	]) {
		const download = page.waitForEvent('download');
		await page.getByRole('button', { name }).click();
		expect((await download).suggestedFilename()).toMatch(new RegExp(`_Standardanforderungskatalog_Barrierefreiheit_Web\\.${extension}$`));
	}
});

test('richtet die Überschriften nach data-heading-level am Host-Knoten aus', async ({ page }) => {
	await page.route(
		(url) => url.pathname === '/',
		async (route) => {
			const response = await route.fetch();
			const body = (await response.text()).replace(
				'<div id="bmi-standardanforderungskatalog-app">',
				'<div id="bmi-standardanforderungskatalog-app" data-heading-level="4">',
			);
			await route.fulfill({ response, body });
		},
	);
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 4, name: 'Standardanforderungskatalog' })).toBeVisible();
	await expect(page.getByRole('heading', { level: 5, name: 'Auswahl' })).toBeVisible();
	await expect(page.getByRole('heading', { level: 6, name: 'Welche Art der IT-Lösung wird entwickelt oder angeschafft?' })).toBeVisible();
	// 4 + 3 = 7 gibt es nicht: Der Text bleibt sichtbar, ist aber keine Überschrift.
	await expect(page.getByText('Funktionalitäten', { exact: true })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Funktionalitäten' })).toHaveCount(0);
	await expect(page.getByRole('heading', { level: 1 })).toHaveCount(0);
});

test('zeigt beim direkten Aufruf der Ergebnisliste die Treffer, auch wenn die Konfiguration langsam lädt', async ({ page }) => {
	await page.goto('about:blank');
	await page.route('**/config/kindOptions.json', async (route) => {
		await new Promise((resolve) => setTimeout(resolve, 1500));
		await route.continue();
	});
	await page.goto('/#/results?kind=web-site&prop=basics');
	await expect(page.getByRole('heading', { name: 'Nur Web' })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Web und Dokument' })).toBeVisible();
});
