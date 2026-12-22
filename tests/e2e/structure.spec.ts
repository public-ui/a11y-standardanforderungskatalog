import { expect, test } from './support/test';

/**
 * ARIA-Snapshots: Semantische Struktur (Rollen, Namen, Überschriften-Ebenen, Zustände, Texte).
 * Plattformunabhängig und damit das wichtigste Sicherheitsnetz für Refactorings.
 * Bewusst als exakter Textvergleich (toMatchSnapshot) statt toMatchAriaSnapshot, weil letzteres
 * Zahlen beim Aktualisieren zu Regex verallgemeinert (z. B. "Abschnitt \d+") und damit Kapitel-
 * nummern, Sortierung und Abschnittszuordnung nicht mehr exakt prüft.
 * Der Footer (mit Versionsnummer) wird separat geprüft, damit Releases keine Snapshots brechen.
 */

const ALL = {
	kinds: ['web-site', 'documents', 'software-open', 'software-closed', 'mobil-open', 'mobil-closed', 'hardware', 'emergency-services'],
	props: ['basics', 'audio', 'video', 'zweiWege', 'rtt', 'biometric', 'authorTools', 'informativ', 'aaa'],
};

test.describe('Struktur (ARIA-Snapshots)', () => {
	test('Auswahl – Ausgangszustand', async ({ app }) => {
		await app.gotoConfigurator();
		expect(await app.mainCard.ariaSnapshot()).toMatchSnapshot('configurator-default.yml');
	});

	test('Auswahl – alle Erläuterungen und Beispiele geöffnet', async ({ app, page }) => {
		await app.gotoConfigurator();
		await page.getByText('Anwendungsbeispiele', { exact: true }).click();
		for (const title of ['Beispiel 1: Informative Website mit Dokumenten und Videos', 'Beispiel 2: Webanwendung', 'Beispiel 3: Mobile Anwendung (App)']) {
			await page.getByText(title).click();
		}
		const switches = page.getByRole('checkbox', { name: 'Erläuterungen zur Auswahl anzeigen' });
		await switches.nth(0).click();
		await switches.nth(1).click();
		await expect(page.getByText('Basisfunktionalitäten sind alle Funktionalitäten', { exact: false })).toBeVisible();

		expect(await app.mainCard.ariaSnapshot()).toMatchSnapshot('configurator-expanded.yml');
	});

	test('Auswahl – Fehlerzustand', async ({ app }) => {
		await app.gotoConfigurator();
		await app.toggle('Basisfunktionalität');
		await app.submitButton.click();
		await expect(app.errorAlert.getByRole('link').first()).toBeFocused();
		expect(await app.mainCard.ariaSnapshot()).toMatchSnapshot('configurator-errors.yml');
	});

	test('Ergebnisliste – zugeklappt', async ({ app }) => {
		await app.gotoResults({ kinds: ['web-site', 'documents', 'software-open'], props: ['basics'] });
		expect(await app.mainCard.ariaSnapshot()).toMatchSnapshot('results-collapsed.yml');
	});

	test('Ergebnisliste – alle Anforderungen ausgeklappt (vollständige Inhalte)', async ({ app }) => {
		await app.gotoResults(ALL);
		await app.expandAll();
		expect(await app.mainCard.ariaSnapshot()).toMatchSnapshot('results-expanded-all.yml');
	});

	test('Footer', async ({ app, page }) => {
		await app.gotoConfigurator();
		await expect(page.locator('#bmi-standardanforderungskatalog-app footer')).toMatchAriaSnapshot(`
			- link "KoliBri powered":
			  - /url: https://public-ui.github.io
			- text: Technische Realisierung vom
			- link "ITZBund":
			  - /url: https://itzbund.de
			- text: /Version \\d+\\.\\d+\\.\\d+(-[\\w.]+)?/
		`);
	});
});

test.describe('Fokus-Management', () => {
	test('nach dem Laden wird „Erläuterungen" fokussiert (Auswahl und Ergebnisliste)', async ({ app, page }) => {
		await app.gotoConfigurator();
		await expect(page.locator('kol-details').first()).toBeFocused();

		await app.toggle('Website/Webanwendung');
		await app.submitButton.click();
		await app.waitForResults();
		await expect(page.locator('kol-details').first()).toBeFocused();
	});

	test('Tab-Reihenfolge der Auswahl beginnt bei Erläuterungen und erreicht alle Checkboxen und den Button', async ({ app, page }) => {
		await app.gotoConfigurator();
		const names: string[] = [];
		for (let i = 0; i < 40; i++) {
			await page.keyboard.press('Tab');
			const name = await page.evaluate(() => {
				let el: Element | null = document.activeElement;
				while (el?.shadowRoot?.activeElement) {
					el = el.shadowRoot.activeElement;
				}
				if (!el) {
					return '';
				}
				const root = el.getRootNode() as Document | ShadowRoot;
				const labelledBy = (el.getAttribute('aria-labelledby') ?? '')
					.split(/\s+/)
					.map((id) => (id ? root.getElementById(id)?.textContent : '') ?? '')
					.join(' ');
				const label =
					[
						labelledBy,
						// KoliBri 5: ein <label> um Symbol und Feld, ein zweites mit dem Text.
						Array.from((el as HTMLInputElement).labels ?? [], (l) => l.textContent).join(' '),
						el.getAttribute('aria-label'),
						el.textContent,
					].find((text) => text?.trim()) ?? '';
				const type = el instanceof HTMLInputElement ? `input[${el.type}]` : el.tagName.toLowerCase();
				return `${type}: ${label.replace(/\s+/g, ' ').trim()}`;
			});
			names.push(name);
			if (name.endsWith('Anforderungskatalog erstellen')) {
				break;
			}
		}
		expect(`${names.join('\n')}\n`).toMatchSnapshot('configurator-tab-order.txt');
	});
});
