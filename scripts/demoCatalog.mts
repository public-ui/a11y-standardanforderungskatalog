import { writeFile } from 'node:fs/promises';

import writeExcelFile from 'write-excel-file/node';

/** Der echte Katalog (config/katalog.xlsx) liegt nicht im Repository, daher wird er hier für Tests und PR-Vorschau nachgebildet. */
export const createDemoCatalog = () => {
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

// Direkter Aufruf: legt den Beispielkatalog im fertigen Build ab, nie in `public`, dort liegt der echte Katalog.
if (import.meta.main) {
	await writeFile('dist/config/katalog.xlsx', await createDemoCatalog());
}
