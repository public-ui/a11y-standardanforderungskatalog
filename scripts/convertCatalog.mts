/**
 * Wandelt den Excel-Katalog in die JSON-Datei um, die die Anwendung lädt.
 *
 * Aufruf: node ./scripts/convertCatalog.mts [Excel-Datei] [JSON-Datei]
 */
import { readFile, writeFile } from 'node:fs/promises';
import { readSheet } from 'read-excel-file/node';

const [input = 'katalog.xlsx', output = 'public/config/katalog.json'] = process.argv.slice(2);

const config = JSON.parse(await readFile(new URL('../public/config/data.json', import.meta.url), 'utf8'));
const rows = await readSheet(input, config.sheetName);

const headers = rows.find((row) => row[0] === config.firstColHeader);
if (!headers) {
	throw new Error(`Keine Kopfzeile gefunden, die mit "${config.firstColHeader}" beginnt.`);
}
const missing = Object.values<string>(config.fixedCols).filter((header) => !headers.includes(header));
if (missing.length > 0) {
	throw new Error(`Spalten fehlen im Katalog: ${missing.join(', ')}`);
}

await writeFile(output, JSON.stringify(rows));
console.log(`${rows.length - rows.indexOf(headers) - 1} Zeilen nach ${output} geschrieben.`);
