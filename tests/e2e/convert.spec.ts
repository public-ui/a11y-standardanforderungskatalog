import { execFile } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';

import { expect, test } from '@playwright/test';
import writeExcelFile from 'write-excel-file/node';

import { katalogRows } from './fixtures/katalog';

const convert = async (rows: (string | null)[][], input: string, output: string) => {
	const cells = rows.map((row) => row.map((value) => (value ? { value } : null)));
	await writeFile(input, await writeExcelFile(cells, { sheet: 'DATEN' }).toBuffer());
	await promisify(execFile)('node', ['scripts/convertCatalog.mts', input, output]);
};

test('wandelt die Katalog-Excel in die JSON-Datei der Anwendung um', async () => {
	const testInfo = test.info();
	const output = testInfo.outputPath('katalog.json');
	await convert(katalogRows, testInfo.outputPath('katalog.xlsx'), output);
	expect(JSON.parse(await readFile(output, 'utf8'))).toEqual(katalogRows);
});

test('bricht ab, wenn Spalten fehlen', async () => {
	const testInfo = test.info();
	const rows = katalogRows.map((row) => row.slice(0, 5));
	await expect(convert(rows, testInfo.outputPath('katalog.xlsx'), testInfo.outputPath('katalog.json'))).rejects.toThrow(
		'Spalten fehlen im Katalog: Anm. Abschnitt 9',
	);
});
