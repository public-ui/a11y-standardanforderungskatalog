import { expect, test } from './support/test';

const WEB_DOC_SW = { kinds: ['web-site', 'documents', 'software-open'], props: ['basics'] };

test.describe('Ergebnisliste (Results)', () => {
	test('zeigt Seitentitel, Erläuterungen, Export-Aktionen und Überschrift', async ({ app, page }) => {
		await app.gotoResults(WEB_DOC_SW);

		await expect(page).toHaveTitle('Standardanforderungskatalog Anforderungsliste | BMI');
		await expect(page.getByText('Erläuterungen zur Auswahl zur Verwendung des Anforderungskatalogs')).toBeVisible();
		await expect(page.getByText('Auf dieser Seite finden Sie eine Liste', { exact: false })).toBeVisible();
		await expect(page.getByRole('link', { name: /Lizenzbedingungen/ })).toHaveAttribute('href', 'https://www.w3.org/WAI/about/using-wai-material/');

		const toolbar = page.getByRole('list', { name: 'Aktionen auf der Ergebnisliste' });
		await expect(toolbar.getByRole('button')).toHaveText(['Als HTML-Dokument herunterladen', 'Als CSV-Dokument herunterladen']);
		await expect(page.getByRole('heading', { level: 2, name: 'Liste der Anforderungen' })).toBeVisible();
	});

	test('filtert nach Art und Basisfunktionalität in Excel-Reihenfolge', async ({ app }) => {
		await app.gotoResults(WEB_DOC_SW);
		expect(await app.resultTitles()).toEqual(['Fx-01 Nicht-Text-Inhalt', 'Fx-02 Kontrast (Minimum)', 'Fx-13 Ohne Anforderungstext']);
	});

	test.describe('Zusatzkriterien (strict options)', () => {
		test('„Höchstmögliches Maß" blendet AAA-Anforderungen nur bei Auswahl ein', async ({ app }) => {
			await app.gotoResults({ kinds: ['web-site'], props: ['basics'] });
			expect(await app.resultTitles()).not.toContain('Fx-05 Position (höchstmögliches Maß)');

			await app.gotoResults({ kinds: ['web-site'], props: ['basics', 'aaa'] });
			expect(await app.resultTitles()).toContain('Fx-05 Position (höchstmögliches Maß)');
		});

		test('„Informativ" blendet informative Anforderungen nur bei Auswahl ein', async ({ app }) => {
			await app.gotoResults({ kinds: ['documents'], props: ['basics'] });
			expect(await app.resultTitles()).toEqual(['Fx-01 Nicht-Text-Inhalt', 'Fx-02 Kontrast (Minimum)']);

			await app.gotoResults({ kinds: ['documents'], props: ['basics', 'informativ'] });
			expect(await app.resultTitles()).toEqual(['Fx-01 Nicht-Text-Inhalt', 'Fx-02 Kontrast (Minimum)', 'Fx-06 Informativer Hinweis', 'Fx-12 Dokumenttitel']);
		});

		test('nur Zusatzkriterium ohne Funktionalität liefert nur Zeilen mit diesem Kriterium', async ({ app }) => {
			await app.gotoResults({ kinds: ['web-site', 'documents'], props: ['informativ'] });
			expect(await app.resultTitles()).toEqual(['Fx-06 Informativer Hinweis', 'Fx-12 Dokumenttitel']);

			await app.gotoResults({ kinds: ['web-site'], props: ['aaa'] });
			expect(await app.resultTitles()).toEqual(['Fx-05 Position (höchstmögliches Maß)']);
		});
	});

	test('liefert eine leere Liste, wenn keine Anforderung passt', async ({ app }) => {
		await app.gotoResults({ kinds: ['hardware'], props: ['audio'] });
		await expect(app.resultItems).toHaveCount(0);
		await expect(app.expandAllToggle).toBeVisible();
	});

	test('ohne Query-Parameter wird eine leere Liste angezeigt', async ({ app }) => {
		await app.gotoResults('');
		await expect(app.resultItems).toHaveCount(0);
	});

	test('unbekannte Art/Eigenschaft in der URL führt nicht zu Fehlern', async ({ app }) => {
		await app.gotoResults('kind=gibt-es-nicht&kind=web-site&prop=gibt-es-auch-nicht&prop=basics');
		expect(await app.resultTitles()).toEqual(['Fx-01 Nicht-Text-Inhalt', 'Fx-02 Kontrast (Minimum)', 'Fx-13 Ohne Anforderungstext']);
	});

	test.describe('Anforderungsdetails', () => {
		test('Akkordeon ist zugeklappt und zeigt nach Klick Rechtsquelle, Kriterien, Beschreibung und Hilfen', async ({ app, page }) => {
			await app.gotoResults(WEB_DOC_SW);
			const item = app.resultItem('Fx-01 Nicht-Text-Inhalt');
			const trigger = item.getByRole('button', { name: 'Fx-01 Nicht-Text-Inhalt' });

			await expect(trigger).toHaveAttribute('aria-expanded', 'false');
			await expect(item.getByText('Rechtsquelle')).toBeHidden();

			await trigger.click();
			await expect(trigger).toHaveAttribute('aria-expanded', 'true');

			for (const heading of [
				'Rechtsquelle',
				'Auswahlkriterien',
				'Anforderungsbeschreibung',
				'Anmerkungen Abschnitt 9',
				'Anmerkungen Abschnitt 10',
				'Anmerkungen Abschnitt 11',
				'Umsetzungshilfen',
			]) {
				await expect(item.getByRole('heading', { level: 4, name: heading })).toBeVisible();
			}

			// Rechtsquellen: nach Kapitelnummern sortiert, "EN 301 549" → "EN", gruppiert nach Art, WCAG am Ende.
			const sources = item.getByRole('list').first().getByRole('listitem');
			await expect(sources).toHaveText([
				'BITV 2.0 § 3 (Web)',
				'EN 9.1.1.1 (Web)',
				'EN 10.1.1.1 (Dokument)',
				'EN 11.1.1.1.1 (Software offen)',
				'WCAG 1.1.1 (A)',
			]);

			await expect(item.getByRole('list').nth(1).getByRole('listitem')).toHaveText(['Basisfunktionalität']);

			// Markdown-Listen und Links aus der Excel werden gerendert.
			await expect(item.getByText('Bilder mit Alternativtext')).toBeVisible();
			const link = item.getByRole('link', { name: /WCAG 1\.1\.1/ });
			await expect(link).toHaveAttribute('href', 'https://www.w3.org/WAI/WCAG21/Understanding/non-text-content');
			// Ist-Verhalten: KolLink mit _target="blank" rendert target="blank" (nicht "_blank").
			await expect(link).toHaveAttribute('target', 'blank');

			// <en>…</en> wird als Fremdsprache ausgezeichnet.
			await expect(item.locator('span[lang="en"]')).toHaveText('non-text content');

			// Nummerierte Umsetzungshilfen.
			await expect(item.getByText('Alternativtexte pflegen')).toBeVisible();
			await expect(item.getByRole('link', { name: /BIK BITV-Test/ })).toHaveAttribute('href', 'https://bitvtest.de');

			await trigger.click();
			await expect(trigger).toHaveAttribute('aria-expanded', 'false');
			await expect(page.getByText('Bilder mit Alternativtext')).toBeHidden();
		});

		test('Anmerkungen je Abschnitt erscheinen nur für gewählte Arten mit passendem Kapitel', async ({ app }) => {
			await app.gotoResults({ kinds: ['web-site'], props: ['basics'] });
			const item = app.resultItem('Fx-01 Nicht-Text-Inhalt');
			await item.getByRole('button', { name: 'Fx-01 Nicht-Text-Inhalt' }).click();

			await expect(item.getByRole('heading', { name: 'Anmerkungen Abschnitt 9' })).toBeVisible();
			await expect(item.getByRole('heading', { name: 'Anmerkungen Abschnitt 10' })).toHaveCount(0);
			await expect(item.getByRole('heading', { name: 'Anmerkungen Abschnitt 11' })).toHaveCount(0);
			await expect(item.getByRole('list').first().getByRole('listitem')).toHaveText(['BITV 2.0 § 3 (Web)', 'EN 9.1.1.1 (Web)', 'WCAG 1.1.1 (A)']);
		});

		test('gleiche Kapitel mehrerer Arten werden zusammengefasst', async ({ app }) => {
			await app.gotoResults({ kinds: ['web-site', 'documents'], props: ['basics'] });
			const item = app.resultItem('Fx-02 Kontrast (Minimum)');
			await item.getByRole('button', { name: 'Fx-02 Kontrast (Minimum)' }).click();
			await expect(item.getByRole('list').first().getByRole('listitem')).toHaveText(['EN 9.1.4.3 (Web, Dokument)', 'WCAG 1.4.3 (AA)']);
		});

		test('ohne gültige Konformitätsstufe entfällt die WCAG-Zeile', async ({ app }) => {
			await app.gotoResults({ kinds: ['hardware'], props: ['basics'] });
			const item = app.resultItem('Fx-07 Hardware-Bedienelemente');
			await item.getByRole('button', { name: 'Fx-07 Hardware-Bedienelemente' }).click();
			await expect(item.getByRole('list').first().getByRole('listitem')).toHaveText(['EN 8.4.1 (Hardware)']);
		});

		test('Zeile ohne Anforderungstext wird ohne Beschreibung angezeigt (Ist-Verhalten)', async ({ app }) => {
			await app.gotoResults({ kinds: ['web-site'], props: ['basics'] });
			const item = app.resultItem('Fx-13 Ohne Anforderungstext');
			await item.getByRole('button', { name: 'Fx-13 Ohne Anforderungstext' }).click();
			await expect(item.getByRole('heading', { name: 'Rechtsquelle' })).toBeVisible();
			await expect(item.getByRole('heading', { name: 'Anforderungsbeschreibung' })).toHaveCount(0);
		});

		test('Auswahlkriterien listen alle mit „x" markierten Eigenschaften (unabhängig von Groß-/Kleinschreibung)', async ({ app }) => {
			await app.gotoResults({ kinds: ['documents'], props: ['basics', 'informativ'] });
			const item = app.resultItem('Fx-12 Dokumenttitel');
			await item.getByRole('button', { name: 'Fx-12 Dokumenttitel' }).click();
			await expect(item.getByRole('list').nth(1).getByRole('listitem')).toHaveText(['Basisfunktionalität', 'Informativ']);

			const contrast = app.resultItem('Fx-02 Kontrast (Minimum)');
			await contrast.getByRole('button', { name: 'Fx-02 Kontrast (Minimum)' }).click();
			await expect(contrast.getByRole('list').nth(1).getByRole('listitem')).toHaveText(['Basisfunktionalität']);
		});
	});

	test.describe('„Alle ausgeklappt"', () => {
		test('klappt alle auf und wieder zu', async ({ app }) => {
			await app.gotoResults(WEB_DOC_SW);
			const triggers = app.resultItems.getByRole('button');
			await expect(triggers).toHaveCount(3);
			await expect(app.expandAllToggle).not.toBeChecked();

			await app.expandAllButton.click();
			await expect(app.expandAllToggle).toBeChecked();
			for (const trigger of await triggers.all()) {
				await expect(trigger).toHaveAttribute('aria-expanded', 'true');
			}

			await app.expandAllButton.click();
			await expect(app.expandAllToggle).not.toBeChecked();
			for (const trigger of await triggers.all()) {
				await expect(trigger).toHaveAttribute('aria-expanded', 'false');
			}
		});

		test('ist teilweise gesetzt, wenn nur einzelne Einträge offen sind, und klappt dann alle auf', async ({ app }) => {
			await app.gotoResults(WEB_DOC_SW);
			await app.resultItem('Fx-02 Kontrast (Minimum)').getByRole('button').click();
			await expect(app.expandAllToggle).toBeChecked({ indeterminate: true });

			await app.expandAllButton.click();
			await expect(app.expandAllToggle).toBeChecked();
			for (const trigger of await app.resultItems.getByRole('button').all()) {
				await expect(trigger).toHaveAttribute('aria-expanded', 'true');
			}

			// Alle einzeln zuklappen → Schalter wieder aus.
			for (const trigger of await app.resultItems.getByRole('button').all()) {
				await trigger.click();
			}
			await expect(app.expandAllToggle).not.toBeChecked();
		});
	});

	test('„Zurück zur Auswahl" führt zur Auswahl mit übernommener Auswahl aus der URL', async ({ app, page }) => {
		await app.gotoResults({ kinds: ['mobil-open', 'hardware'], props: ['video', 'rtt'] });
		await app.backButton.click();

		await expect(page).toHaveURL(/#\/$/);
		await expect(app.submitButton).toBeVisible();
		await expect(app.checkbox('Mobile Anwendung (offen)')).toBeChecked();
		await expect(app.checkbox('Hardware')).toBeChecked();
		await expect(app.checkbox('Video')).toBeChecked();
		await expect(app.checkbox('Echtzeittext (RTT)')).toBeChecked();
		await expect(app.checkbox('Basisfunktionalität')).not.toBeChecked();
	});

	test('Browser-Zurück kehrt von der Ergebnisliste zur Auswahl zurück', async ({ app, page }) => {
		await app.gotoConfigurator();
		await app.toggle('Website/Webanwendung');
		await app.submitButton.click();
		await app.waitForResults();

		await page.goBack();
		await expect(app.submitButton).toBeVisible();
		await expect(app.checkbox('Website/Webanwendung')).toBeChecked();
	});

	test('unbekannte Route leitet auf die Auswahl um', async ({ app, page }) => {
		await page.goto('./#/gibt-es-nicht');
		await expect(page).toHaveURL(/#\/$/);
		await expect(app.submitButton).toBeVisible();
	});
});
