import { expect, test } from './support/test';

const KINDS = [
	'Website/Webanwendung',
	'Dokument',
	'Software (offen)',
	'Software (geschlossen)',
	'Mobile Anwendung (offen)',
	'Mobile Anwendung (geschlossen)',
	'Hardware',
	'Vermittlungs-/Notrufdienst',
];
const FUNCTIONS = ['Basisfunktionalität', 'Audio', 'Video', 'Zweiwege-Sprachkommunikation', 'Echtzeittext (RTT)', 'Biometrie', 'Autorenwerkzeug'];
const ADDITIONAL = ['Informativ', 'Höchstmögliches Maß'];

test.describe('Auswahlseite (Configurator)', () => {
	test.beforeEach(async ({ app }) => {
		await app.gotoConfigurator();
	});

	test('zeigt Titel, Überschriften und Dokumenttitel', async ({ page }) => {
		await expect(page).toHaveTitle('Standardanforderungskatalog für die Barrierefreiheit | BMI');
		await expect(page.getByRole('heading', { level: 1, name: 'Standardanforderungskatalog' })).toBeVisible();
		await expect(page.getByRole('heading', { level: 2, name: 'Auswahl' })).toBeVisible();
		await expect(page.getByRole('heading', { level: 3, name: 'Welche Art der IT-Lösung wird entwickelt oder angeschafft?' })).toBeVisible();
		await expect(page.getByRole('heading', { level: 3, name: 'Welche der folgenden Eigenschaften treffen zu?' })).toBeVisible();
		await expect(page.getByRole('heading', { level: 4, name: 'Funktionalitäten' })).toBeVisible();
		await expect(page.getByRole('heading', { level: 4, name: 'Zusätzliche Auswahlkriterien' })).toBeVisible();
	});

	test('listet alle Arten und Eigenschaften in fester Reihenfolge', async ({ page }) => {
		const kindGroup = page.getByRole('group', { name: 'Bitte wählen Sie mindestens eine der folgenden Arten aus.' });
		await expect(kindGroup.getByRole('checkbox')).toHaveCount(KINDS.length);
		for (const [index, label] of KINDS.entries()) {
			await expect(kindGroup.getByRole('checkbox').nth(index)).toHaveAccessibleName(label);
		}

		const propertyGroup = page.getByRole('group', { name: 'Bitte wählen Sie mindestens eine der folgenden Eigenschaften aus.' });
		const all = [...FUNCTIONS, ...ADDITIONAL];
		await expect(propertyGroup.getByRole('checkbox')).toHaveCount(all.length);
		for (const [index, label] of all.entries()) {
			await expect(propertyGroup.getByRole('checkbox').nth(index)).toHaveAccessibleName(label);
		}
	});

	test('Vorauswahl: keine Art, nur „Basisfunktionalität"', async ({ app }) => {
		for (const label of KINDS) {
			await expect(app.checkbox(label)).not.toBeChecked();
		}
		await expect(app.checkbox('Basisfunktionalität')).toBeChecked();
		for (const label of [...FUNCTIONS.slice(1), ...ADDITIONAL]) {
			await expect(app.checkbox(label)).not.toBeChecked();
		}
	});

	test('Erläuterungen sind geöffnet und lassen sich schließen', async ({ page }) => {
		const intro = page.getByText('In der Praxis ist es notwendig', { exact: false });
		await expect(intro).toBeVisible();
		await page.getByText('Erläuterungen', { exact: true }).click();
		await expect(intro).toBeHidden();
		await page.getByText('Erläuterungen', { exact: true }).click();
		await expect(intro).toBeVisible();
	});

	test('Anwendungsbeispiele sind zugeklappt und einzeln aufklappbar', async ({ page }) => {
		const example1 = page.getByText('Beispiel 1: Informative Website mit Dokumenten und Videos');
		await expect(example1).toBeHidden();

		await page.getByText('Anwendungsbeispiele', { exact: true }).click();
		await expect(example1).toBeVisible();
		await expect(page.getByText('Beispiel 2: Webanwendung')).toBeVisible();
		await expect(page.getByText('Beispiel 3: Mobile Anwendung (App)')).toBeVisible();

		const example1Text = page.getByText('Sie möchten eine informative Website umsetzen', { exact: false });
		await expect(example1Text).toBeHidden();
		await example1.click();
		await expect(example1Text).toBeVisible();
	});

	test('Schalter „Erläuterungen zur Auswahl anzeigen" blendet Hinweise je Bereich ein und aus', async ({ page }) => {
		const switches = page.getByRole('checkbox', { name: 'Erläuterungen zur Auswahl anzeigen' });
		await expect(switches).toHaveCount(2);

		const kindHint = page.getByText('Jede IT-Lösung, die mit Webtechnologie erstellt wurde', { exact: false });
		const propertyHint = page.getByText('Basisfunktionalitäten sind alle Funktionalitäten', { exact: false });
		await expect(kindHint).toBeHidden();
		await expect(propertyHint).toBeHidden();

		await switches.nth(0).click();
		await expect(switches.nth(0)).toBeChecked();
		await expect(kindHint).toBeVisible();
		await expect(propertyHint).toBeHidden();

		await switches.nth(1).click();
		await expect(propertyHint).toBeVisible();

		await switches.nth(0).click();
		await expect(kindHint).toBeHidden();
		await expect(propertyHint).toBeVisible();
	});

	test('Validierung: ohne Art erscheint genau ein Hinweis und die URL bleibt', async ({ app, page }) => {
		await app.submitButton.click();

		await expect(app.errorAlert).toBeVisible();
		await expect(app.errorAlert).toContainText('Hinweise zur Auswahl');
		await expect(app.errorAlert).toContainText(
			'Bitte vervollständigen Sie Ihre Auswahl und klicken Sie anschließend erneut auf die Schaltfläche "Anforderungskatalog erstellen".',
		);
		const errorLinks = app.errorAlert.getByRole('link');
		await expect(errorLinks).toHaveCount(1);
		await expect(errorLinks.first()).toHaveAccessibleName('Bitte wählen Sie mindestens eine Art aus.');
		await expect(page).not.toHaveURL(/results/);

		// Fokus wird nach dem Scrollen auf den ersten Fehler gesetzt.
		await expect(errorLinks.first()).toBeFocused();
	});

	test('Validierung: ohne Art und Eigenschaft erscheinen beide Hinweise; Links fokussieren die Felder', async ({ app }) => {
		await app.toggle('Basisfunktionalität');
		await app.submitButton.click();

		const errorLinks = app.errorAlert.getByRole('link');
		await expect(errorLinks).toHaveCount(2);
		await expect(errorLinks.nth(0)).toHaveAccessibleName('Bitte wählen Sie mindestens eine Art aus.');
		await expect(errorLinks.nth(1)).toHaveAccessibleName('Bitte wählen Sie mindestens eine Eigenschaft aus.');
		await expect(errorLinks.first()).toBeFocused();

		await errorLinks.nth(0).click();
		await expect(app.checkbox('Website/Webanwendung')).toBeFocused();

		await errorLinks.nth(1).click();
		await expect(app.checkbox('Basisfunktionalität')).toBeFocused();
	});

	test('Validierung: Hinweise verschwinden nach gültiger Auswahl und Absenden', async ({ app, page }) => {
		await app.submitButton.click();
		await expect(app.errorAlert).toBeVisible();

		await app.toggle('Hardware');
		await app.submitButton.click();
		await expect(page).toHaveURL(/#\/results\?kind=hardware&prop=basics$/);
		await app.waitForResults();
	});

	test('Absenden erzeugt Query-Parameter in Klick-Reihenfolge', async ({ app, page }) => {
		await app.toggle('Dokument');
		await app.toggle('Website/Webanwendung');
		await app.toggle('Video');
		await app.toggle('Höchstmögliches Maß');
		await app.submitButton.click();

		await expect(page).toHaveURL(/#\/results\?kind=documents&kind=web-site&prop=basics&prop=video&prop=aaa$/);
		await app.waitForResults();
	});

	test('Abwählen entfernt Werte wieder aus der Auswahl', async ({ app, page }) => {
		await app.toggle('Dokument');
		await app.toggle('Hardware');
		await app.toggle('Dokument');
		await app.toggle('Audio');
		await app.toggle('Basisfunktionalität');
		await app.submitButton.click();

		await expect(page).toHaveURL(/#\/results\?kind=hardware&prop=audio$/);
		await app.waitForResults();
	});

	test('Auswahl bleibt in der Sitzung erhalten (Zurück-Button und Reload)', async ({ app, page }) => {
		await app.toggle('Software (offen)');
		await app.toggle('Biometrie');
		await app.submitButton.click();
		await app.waitForResults();

		await app.backButton.click();
		await expect(app.submitButton).toBeVisible();
		await expect(app.checkbox('Software (offen)')).toBeChecked();
		await expect(app.checkbox('Biometrie')).toBeChecked();
		await expect(app.checkbox('Basisfunktionalität')).toBeChecked();
		await expect(app.checkbox('Website/Webanwendung')).not.toBeChecked();

		await page.reload();
		await app.waitForHydration();
		await expect(app.checkbox('Software (offen)')).toBeChecked();
		await expect(app.checkbox('Biometrie')).toBeChecked();

		const storage = await page.evaluate(() => ({
			kinds: JSON.parse(sessionStorage.getItem('kinds') ?? 'null') as unknown,
			props: Object.keys(JSON.parse(sessionStorage.getItem('solutionProperties') ?? '{}') as object),
		}));
		expect(storage).toEqual({ kinds: ['software-open'], props: ['basics', 'biometric'] });
	});

	test('Footer verlinkt KoliBri und ITZBund und zeigt die Version', async ({ page }) => {
		await expect(page.getByRole('link', { name: /^KoliBri/ })).toHaveAttribute('href', 'https://public-ui.github.io');
		await expect(page.getByRole('link', { name: 'ITZBund' })).toHaveAttribute('href', 'https://itzbund.de');
		await expect(page.getByText(/^Version \d+\.\d+\.\d+(-[\w.]+)?$/)).toBeVisible();
	});
});
