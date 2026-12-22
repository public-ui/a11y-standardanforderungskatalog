import { expect, test } from './support/test';

/**
 * Golden-Master der Filterlogik (Catalog.filterData):
 * Für jede Kombination wird die Liste der angezeigten Titel als JSON-Snapshot festgehalten.
 * Ein Refactoring darf diese Snapshots nicht verändern.
 */

const KINDS = ['web-site', 'documents', 'software-open', 'software-closed', 'mobil-open', 'mobil-closed', 'hardware', 'emergency-services'];
const FUNCTIONS = ['basics', 'audio', 'video', 'zweiWege', 'rtt', 'biometric', 'authorTools'];
const STRICT = ['informativ', 'aaa'];

type Combination = { kinds: string[]; props: string[] };

const key = ({ kinds, props }: Combination) => `kind=${kinds.join('+')} | prop=${props.join('+')}`;

const collect = async (app: import('./support/test').AppPage, combinations: Combination[]) => {
	const result: Record<string, string[]> = {};
	for (const combination of combinations) {
		await app.gotoResults(combination);
		result[key(combination)] = await app.resultTitles();
	}
	return `${JSON.stringify(result, null, '\t')}\n`;
};

test.describe('Filtermatrix (Golden Master)', () => {
	test('jede Art einzeln mit allen Funktionalitäten', async ({ app }) => {
		const combinations = KINDS.map((kind) => ({ kinds: [kind], props: FUNCTIONS }));
		expect(await collect(app, combinations)).toMatchSnapshot('kinds-with-all-functions.json');
	});

	test('jede Eigenschaft einzeln mit allen Arten', async ({ app }) => {
		const combinations = [...FUNCTIONS, ...STRICT].map((prop) => ({ kinds: KINDS, props: [prop] }));
		expect(await collect(app, combinations)).toMatchSnapshot('props-with-all-kinds.json');
	});

	test('Zusatzkriterien in Kombination mit Basisfunktionalität', async ({ app }) => {
		const combinations: Combination[] = [
			{ kinds: KINDS, props: ['basics'] },
			{ kinds: KINDS, props: ['basics', 'informativ'] },
			{ kinds: KINDS, props: ['basics', 'aaa'] },
			{ kinds: KINDS, props: ['basics', 'informativ', 'aaa'] },
			{ kinds: KINDS, props: [...FUNCTIONS, ...STRICT] },
		];
		expect(await collect(app, combinations)).toMatchSnapshot('strict-options.json');
	});

	test('Reihenfolge der Query-Parameter beeinflusst das Ergebnis nicht', async ({ app }) => {
		await app.gotoResults({ kinds: ['web-site', 'documents'], props: ['basics', 'video', 'aaa'] });
		const forward = await app.resultTitles();
		await app.gotoResults({ kinds: ['documents', 'web-site'], props: ['aaa', 'video', 'basics'] });
		expect(await app.resultTitles()).toEqual(forward);
	});
});
