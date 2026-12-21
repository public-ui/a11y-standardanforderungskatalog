import { expect, Locator, Page, test as base } from '@playwright/test';

import { buildKatalogXlsx } from '../fixtures/katalog';

/** Fester Zeitpunkt für reproduzierbare Dateinamen (Export) und Screenshots. */
const FIXED_NOW = new Date('2026-03-15T10:30:00+01:00');

/**
 * Bekannte, bereits vor den Tests bestehende Ladefehler des Builds:
 * - assets/bundes/style.css wird in index.html referenziert, aber nicht ausgeliefert.
 * - sw.js (PWA) wird vom Build nicht erzeugt.
 */
const KNOWN_FAILED_REQUESTS = [/\/assets\/bundes\/style\.css$/, /\/sw\.js$/];

type Fixtures = {
	/**
	 * Laufzeitfehler der Seite (pageerror, console.error, HTTP-Fehler >= 400).
	 * Wird nach jedem Test automatisch geprüft und lässt den Test bei unerwarteten Fehlern scheitern.
	 */
	runtimeErrors: string[];
	app: AppPage;
};

type WorkerFixtures = {
	katalogXlsx: Buffer;
};

const CONFIG_FILES = /\/config\/(kindOptions|solutionProperties)\.json$/;

/**
 * Bekannter Bug (siehe known-issues.spec.ts): Der Router startet den /results-Loader schon beim
 * Import von App.tsx, also bevor configurationService.init() die Konfiguration geladen hat. Ist
 * die Excel schneller, wird ohne Konfiguration gefiltert und die Liste ist leer.
 * Damit die Regressionstests deterministisch sind, liefert die Fixture die Excel erst aus, wenn
 * beide Konfigurationsdateien des aktuellen Dokuments geladen sind.
 */
const gateUntilConfigLoaded = (page: Page) => {
	let loaded = new Set<string>();
	let release: () => void = () => undefined;
	let ready = new Promise<void>((resolve) => (release = resolve));
	page.on('request', (request) => {
		if (request.isNavigationRequest() && request.frame() === page.mainFrame()) {
			loaded = new Set();
			ready = new Promise<void>((resolve) => (release = resolve));
		}
	});
	page.on('requestfinished', (request) => {
		const match = CONFIG_FILES.exec(request.url());
		if (match) {
			loaded.add(match[1]);
			if (loaded.size === 2) {
				release();
			}
		}
	});
	return () => ready;
};

export const test = base.extend<Fixtures, WorkerFixtures>({
	katalogXlsx: [
		// eslint-disable-next-line no-empty-pattern -- Playwright verlangt die Objekt-Destrukturierung
		async ({}, use) => {
			await use(await buildKatalogXlsx());
		},
		{ scope: 'worker' },
	],

	page: async ({ page, katalogXlsx }, use) => {
		await page.clock.setFixedTime(FIXED_NOW);
		const configLoaded = gateUntilConfigLoaded(page);
		await page.route('**/config/katalog.xlsx', async (route) => {
			await configLoaded();
			await route.fulfill({
				status: 200,
				contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
				body: katalogXlsx,
			});
		});
		await use(page);
	},

	runtimeErrors: [
		async ({ page }, use) => {
			const errors: string[] = [];
			page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
			page.on('console', (msg) => {
				// Ladefehler werden über 'response' mit URL erfasst.
				if (msg.type() === 'error' && !msg.text().startsWith('Failed to load resource')) {
					errors.push(`console.error: ${msg.text()}`);
				}
			});
			page.on('response', (response) => {
				const url = response.url();
				if (response.status() >= 400 && !KNOWN_FAILED_REQUESTS.some((known) => known.test(url))) {
					errors.push(`HTTP ${response.status()}: ${url}`);
				}
			});
			await use(errors);
			expect(errors, 'Unerwartete Laufzeitfehler auf der Seite').toEqual([]);
		},
		{ auto: true },
	],

	app: async ({ page }, use) => {
		await use(new AppPage(page));
	},
});

export { expect };

/** Page Object für die beiden Seiten (Auswahl und Ergebnisliste). */
export class AppPage {
	public constructor(public readonly page: Page) {}

	// ---------- Navigation ----------

	public async gotoConfigurator() {
		await this.page.goto('./');
		await expect(this.submitButton).toBeVisible();
		await this.waitForHydration();
		await this.waitForInitialFocus();
	}

	public async gotoResults(params: { kinds: string[]; props: string[] } | string) {
		const query =
			typeof params === 'string' ? params : new URLSearchParams([...params.kinds.map((k) => ['kind', k]), ...params.props.map((p) => ['prop', p])]).toString();
		// Reiner Hash-Wechsel würde nur clientseitig neu rendern; für isolierte Prüfungen immer frisch laden.
		await this.page.goto('about:blank');
		await this.page.goto(`./#/results?${query}`);
		await this.waitForResults();
	}

	public async waitForResults() {
		await expect(this.backButton).toBeVisible();
		await this.waitForHydration();
		await this.waitForInitialFocus();
	}

	/**
	 * Nach jedem Routenwechsel setzt die App nach 500 ms den Fokus auf die erste <kol-details>
	 * (App.tsx → scrollToTop). Darauf warten, damit dieser Timer keine späteren Interaktionen stört.
	 */
	public async waitForInitialFocus() {
		await expect(this.page.locator('kol-details').first()).toBeFocused();
	}

	/** Wartet, bis alle KoliBri-Web-Components hydriert sind. */
	public async waitForHydration() {
		await this.page.waitForFunction(() => {
			const pending = Array.from(document.querySelectorAll('*')).filter((el) => el.tagName.startsWith('KOL-') && !el.classList.contains('hydrated'));
			return pending.length === 0;
		});
	}

	/** Inhaltskarte der App ohne Footer (Footer enthält die Versionsnummer). */
	public get mainCard(): Locator {
		return this.page.locator('#bmi-standardanforderungskatalog-app > div > div');
	}

	// ---------- Auswahl (Configurator) ----------

	public get submitButton(): Locator {
		return this.page.getByRole('button', { name: 'Anforderungskatalog erstellen' });
	}

	public checkbox(label: string): Locator {
		return this.page.getByRole('checkbox', { name: label, exact: true });
	}

	/**
	 * Klickt eine KoliBri-Checkbox wie ein Mensch an. Das native <input> wird vom sichtbaren
	 * Icon überdeckt, daher wird auf dieselbe Position geklickt (force) und der Wechsel geprüft.
	 */
	public async toggle(label: string) {
		const checkbox = this.checkbox(label);
		const before = await checkbox.isChecked();
		await checkbox.click({ force: true });
		await expect(checkbox).toBeChecked({ checked: !before });
	}

	public get errorAlert(): Locator {
		return this.page.locator('kol-alert');
	}

	// ---------- Ergebnisliste (Results) ----------

	public get backButton(): Locator {
		return this.page.getByRole('button', { name: 'Zurück zur Auswahl' });
	}

	public get expandAllToggle(): Locator {
		return this.page.getByRole('checkbox', { name: 'Alle ausgeklappt' });
	}

	/** Sichtbare Schaltfläche (variant="button") des „Alle ausgeklappt"-Schalters. */
	public get expandAllButton(): Locator {
		return this.page.locator('kol-input-checkbox[_label="Alle ausgeklappt"]');
	}

	/** Klickt „Alle ausgeklappt" und wartet, bis jeder Eintrag aufgeklappt gerendert ist. */
	public async expandAll() {
		await this.expandAllButton.click();
		await expect(this.expandAllToggle).toBeChecked();
		for (const trigger of await this.resultItems.getByRole('button').all()) {
			await expect(trigger).toHaveAttribute('aria-expanded', 'true');
		}
	}

	public get resultItems(): Locator {
		return this.page.locator('kol-accordion');
	}

	public resultItem(title: string): Locator {
		return this.resultItems.filter({ has: this.page.getByRole('button', { name: title, exact: true }) });
	}

	public async resultTitles(): Promise<string[]> {
		return this.resultItems.evaluateAll((items) =>
			items.map((item) => item.getAttribute('_label') ?? (item as HTMLElement & { _label?: string })._label ?? ''),
		);
	}
}
