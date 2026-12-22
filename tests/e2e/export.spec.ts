import { buffer } from 'node:stream/consumers';

import { Download } from '@playwright/test';

import { katalogRows } from './fixtures/katalog';
import { AppPage, expect, test } from './support/test';

/**
 * Export (CSV/HTML): Dateiname und kompletter Dateiinhalt werden als Snapshot festgehalten.
 * Die Uhr ist auf FIXED_NOW (15.03.2026) fixiert, damit der Dateiname stabil ist.
 */

const download = async (app: AppPage, label: string): Promise<{ file: Download; content: string }> => {
	const [file] = await Promise.all([app.page.waitForEvent('download'), app.page.getByRole('button', { name: label }).click()]);
	// Als Stream lesen: Läuft der Browser im Docker-Container, liegt die Datei nicht lokal. Bytes statt text(), das entfernt das BOM.
	const content = (await buffer(await file.createReadStream())).toString('utf-8');
	return { file, content };
};

const SETUPS = {
	'web-doc-sw': { kinds: ['web-site', 'documents', 'software-open'], props: ['basics'] },
	all: {
		kinds: ['web-site', 'documents', 'software-open', 'software-closed', 'mobil-open', 'mobil-closed', 'hardware', 'emergency-services'],
		props: ['basics', 'audio', 'video', 'zweiWege', 'rtt', 'biometric', 'authorTools', 'informativ', 'aaa'],
	},
	'hardware-only': { kinds: ['hardware'], props: ['basics'] },
};

test.describe('Export', () => {
	test('Dateinamen enthalten Datum und Kürzel der Arten', async ({ app }) => {
		await app.gotoResults(SETUPS['web-doc-sw']);
		const csv = await download(app, 'Als CSV-Dokument herunterladen');
		expect(csv.file.suggestedFilename()).toBe('20260315_Standardanforderungskatalog_Barrierefreiheit_Web_Dok_SW-off.csv');
		const html = await download(app, 'Als HTML-Dokument herunterladen');
		expect(html.file.suggestedFilename()).toBe('20260315_Standardanforderungskatalog_Barrierefreiheit_Web_Dok_SW-off.html');
	});

	test('CSV: BOM, Semikolon, durchgehend in Anführungszeichen, Metadaten vor Kopfzeile', async ({ app }) => {
		await app.gotoResults(SETUPS['web-doc-sw']);
		const { content } = await download(app, 'Als CSV-Dokument herunterladen');
		expect(content.startsWith('\ufeff')).toBe(true);
		const lines = content.replace(/^\ufeff/, '').split('\n');
		expect(lines[0]).toBe(
			'"Folgende Versionen liegen den hier genannten Anforderungen zugrunde:";"BITV 2.0, Stand Mai 2019";"EN 301 549, V. 3.2.1 (kurz EN)";"WCAG 2.1"',
		);
		expect(lines[1]).toMatch(/^"Quelle";"Portal Barrierefreiheit";"https:\/\/www\.barrierefreiheit-dienstekonsolidierung\.bund\.de\//);
		expect(lines[2]).toMatch(/^"Titel";"Anforderung";"Konformitätsstufe";"WCAG-Kapitel";"Website\/Webanwendung";"Dokument";"Software \(offen\)";/);
	});

	for (const [name, setup] of Object.entries(SETUPS)) {
		test(`CSV-Inhalt (${name})`, async ({ app }) => {
			await app.gotoResults(setup);
			const { content } = await download(app, 'Als CSV-Dokument herunterladen');
			expect(content).toMatchSnapshot(`${name}.csv`);
		});

		test(`HTML-Inhalt (${name})`, async ({ app }) => {
			await app.gotoResults(setup);
			const { content } = await download(app, 'Als HTML-Dokument herunterladen');
			expect(content).toMatchSnapshot(`${name}.html`);
		});
	}

	test('HTML-Export ist ein eigenständiges, lesbares Dokument', async ({ app, page }) => {
		await app.gotoResults(SETUPS['web-doc-sw']);
		const { content } = await download(app, 'Als HTML-Dokument herunterladen');

		await page.setContent(content);
		await expect(page).toHaveTitle('20260315 Standardanforderungskatalog Barrierefreiheit Web Dok SW-off');
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(['Metadaten', 'Anforderungen']);
		await expect(page.getByRole('link', { name: 'Portal Barrierefreiheit' })).toBeVisible();

		const table = page.getByRole('table');
		await expect(table.getByRole('columnheader')).toContainText(['Titel', 'Anforderung', 'Konformitätsstufe', 'WCAG-Kapitel']);
		// Erste Spalte jeder Zeile ist ein <th> (Screenreader-Matrix).
		await expect(table.locator('tbody th')).toHaveText([/^Fx-01 Nicht-Text-Inhalt\s*$/, /^Fx-02 Kontrast \(Minimum\)\s*$/, /^Fx-13 Ohne Anforderungstext\s*$/]);
		// "⨯" wird im HTML als "✔" dargestellt.
		await expect(table.getByRole('row', { name: /Fx-02/ }).getByRole('cell', { name: '✔' }).first()).toBeVisible();
	});

	test('HTML-Export übernimmt kein HTML und keine fremden Link-Schemata aus dem Katalog', async ({ app, page }) => {
		const headerIndex = katalogRows.findIndex((row) => row[0] === 'Nr.');
		const headers = katalogRows[headerIndex];
		const row = katalogRows[headerIndex + 1].map((cell, i) =>
			headers[i] === 'Anforderung'
				? '<img src=x onerror=alert(1)> <b>fett</b>\n[Skript](javascript:alert(1))\n[Attribut](https://example.org/"onclick="alert)'
				: cell,
		);
		await page.route('**/config/katalog.json', (route) => route.fulfill({ json: [headers, row] }));
		await app.gotoResults(SETUPS['web-doc-sw']);
		const { content } = await download(app, 'Als HTML-Dokument herunterladen');

		await page.setContent(content);
		const cell = page.locator('tbody td').first();
		await expect(cell).toContainText('<img src=x onerror=alert(1)> <b>fett</b>');
		await expect(cell.locator('img, b, [onclick]')).toHaveCount(0);
		await expect(cell.getByRole('link')).toHaveText(['Attribut']);
	});
});
