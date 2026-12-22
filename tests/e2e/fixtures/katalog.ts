/**
 * Deterministische Test-Fixture für `config/katalog.xlsx`.
 *
 * Die echte Katalog-Excel ist per .gitignore nicht im Repository. Diese Fixture bildet
 * dieselbe Struktur nach (Blatt "DATEN", Vorspann-Zeilen, Kopfzeile ab "Nr.", feste und
 * benutzerdefinierte Spalten gemäß public/config/*.json) und deckt gezielt die
 * Filter- und Darstellungsfälle der Anwendung ab.
 */
import writeExcelFile from 'write-excel-file/node';

const SHEET_NAME = 'DATEN';

const HEADERS = [
	'Nr.',
	'Abschnitt',
	'Titel der Anforderung',
	'Anforderung',
	'WCAG-Abschnitt',
	'A, AA, AAA',
	// Arten der IT-Lösung (kindOptions.json → excelColHeader)
	'Website / Web-Anw.',
	'Dokumente',
	'SW offen',
	'SW geschl.',
	'Mob offen',
	'Mob geschl.',
	'Hard-ware',
	'Vermittlungs- und Notrufdienste',
	// Eigenschaften (solutionProperties.json → excelColHeader)
	'Basic',
	'Informativ',
	'Audio',
	'Video',
	'2-Wege-Komm',
	'RTT',
	'Biometrie',
	'Autoren-werkzeug',
	'Höchstmögliches Maß',
	// Anmerkungen / Hilfen
	'Anm. Abschnitt 9',
	'Anm. Abschnitt 10',
	'Anm. Abschnitt 11',
	'Umsetzungshilfe(n)',
] as const;

type Header = (typeof HEADERS)[number];
type FixtureRow = Partial<Record<Header, string>>;

/**
 * Fachlich sortierte Fixture-Zeilen. Jede Zeile hat einen sprechenden Titel mit Präfix "Fx-NN",
 * damit Snapshots und Assertions lesbar bleiben.
 */
const ROWS: FixtureRow[] = [
	{
		'Nr.': '1',
		Abschnitt: '9.1.1.1',
		'Titel der Anforderung': 'Fx-01 Nicht-Text-Inhalt',
		Anforderung:
			'Alle Nicht-Text-Inhalte haben eine Textalternative.\n- Bilder mit Alternativtext\n- Grafiken mit Beschreibung\nSiehe [WCAG 1.1.1](https://www.w3.org/WAI/WCAG21/Understanding/non-text-content) für <en>non-text content</en>.',
		'WCAG-Abschnitt': '1.1.1',
		'A, AA, AAA': 'A',
		'Website / Web-Anw.': 'EN 301 549 9.1.1.1\nBITV 2.0 § 3',
		Dokumente: 'EN 301 549 10.1.1.1',
		'SW offen': 'EN 301 549 11.1.1.1.1',
		Basic: 'x',
		'Anm. Abschnitt 9': 'Anmerkung zu Web-Inhalten.',
		'Anm. Abschnitt 10': 'Anmerkung zu Dokumenten.',
		'Anm. Abschnitt 11': 'Anmerkung zu Software.',
		'Umsetzungshilfe(n)': '1. Alternativtexte pflegen\n2. Dekorative Bilder auszeichnen\n[BIK BITV-Test](https://bitvtest.de)',
	},
	{
		'Nr.': '2',
		Abschnitt: '9.1.4.3',
		'Titel der Anforderung': 'Fx-02 Kontrast (Minimum)',
		Anforderung: 'Text hat ein Kontrastverhältnis von mindestens 4,5:1.',
		'WCAG-Abschnitt': '1.4.3',
		'A, AA, AAA': 'AA',
		'Website / Web-Anw.': 'EN 301 549 9.1.4.3',
		Dokumente: 'EN 301 549 9.1.4.3',
		Basic: 'X',
	},
	{
		'Nr.': '3',
		Abschnitt: '9.1.2.1',
		'Titel der Anforderung': 'Fx-03 Reine Audio-Inhalte',
		Anforderung: 'Für aufgezeichnete Audio-Inhalte gibt es eine Alternative.',
		'WCAG-Abschnitt': '1.2.1',
		'A, AA, AAA': 'A',
		'Website / Web-Anw.': 'EN 301 549 9.1.2.1',
		'Mob offen': 'EN 301 549 11.1.2.1.1',
		Audio: 'x',
	},
	{
		'Nr.': '4',
		Abschnitt: '9.1.2.2',
		'Titel der Anforderung': 'Fx-04 Untertitel (aufgezeichnet)',
		Anforderung: 'Aufgezeichnete Videos haben Untertitel.',
		'WCAG-Abschnitt': '1.2.2',
		'A, AA, AAA': 'A',
		'Website / Web-Anw.': 'EN 301 549 9.1.2.2',
		'Mob offen': 'EN 301 549 11.1.2.2',
		Video: 'x',
		'Umsetzungshilfe(n)': 'Untertitel synchron anbieten.',
	},
	{
		'Nr.': '5',
		Abschnitt: '9.2.4.8',
		'Titel der Anforderung': 'Fx-05 Position (höchstmögliches Maß)',
		Anforderung: 'Informationen über die Position innerhalb einer Gruppe von Seiten sind verfügbar.',
		'WCAG-Abschnitt': '2.4.8',
		'A, AA, AAA': 'AAA',
		'Website / Web-Anw.': 'EN 301 549 9.2.4.8',
		Basic: 'x',
		'Höchstmögliches Maß': 'x',
	},
	{
		'Nr.': '6',
		Abschnitt: '5.1.1',
		'Titel der Anforderung': 'Fx-06 Informativer Hinweis',
		Anforderung: 'Informative Erläuterung ohne prüfbare Anforderung.',
		'WCAG-Abschnitt': '-',
		'A, AA, AAA': '-',
		'Website / Web-Anw.': 'EN 301 549 5.1.1',
		Dokumente: 'EN 301 549 5.1.1',
		Informativ: 'x',
	},
	{
		'Nr.': '7',
		Abschnitt: '8.1.1',
		'Titel der Anforderung': 'Fx-07 Hardware-Bedienelemente',
		Anforderung: 'Bedienelemente sind taktil erkennbar.',
		'WCAG-Abschnitt': '-',
		'A, AA, AAA': 'n. a.',
		'Hard-ware': 'EN 301 549 8.4.1',
		Basic: 'x',
	},
	{
		'Nr.': '8',
		Abschnitt: '6.1',
		'Titel der Anforderung': 'Fx-08 Audio-Bandbreite',
		Anforderung: 'Zweiwege-Sprachkommunikation unterstützt eine Bandbreite von mindestens 7 kHz.',
		'WCAG-Abschnitt': '-',
		'A, AA, AAA': 'A',
		'SW geschl.': 'EN 301 549 6.1',
		'Vermittlungs- und Notrufdienste': 'EN 301 549 6.1',
		'2-Wege-Komm': 'x',
	},
	{
		'Nr.': '9',
		Abschnitt: '6.2.1.1',
		'Titel der Anforderung': 'Fx-09 RTT-Kommunikation',
		Anforderung: 'Echtzeittext kann gesendet und empfangen werden.',
		'WCAG-Abschnitt': '-',
		'A, AA, AAA': 'A',
		'Vermittlungs- und Notrufdienste': 'EN 301 549 6.2.1.1',
		RTT: 'x',
	},
	{
		'Nr.': '10',
		Abschnitt: '5.3',
		'Titel der Anforderung': 'Fx-10 Biometrie',
		Anforderung: 'Biometrische Identifikation ist nicht die einzige Methode.',
		'WCAG-Abschnitt': '-',
		'A, AA, AAA': 'A',
		'Mob geschl.': 'EN 301 549 5.3',
		Biometrie: 'x',
	},
	{
		'Nr.': '11',
		Abschnitt: '11.8.2',
		'Titel der Anforderung': 'Fx-11 Barrierefreie Inhalte erstellen',
		Anforderung: 'Autorenwerkzeuge ermöglichen barrierefreie Inhalte.',
		'WCAG-Abschnitt': '-',
		'A, AA, AAA': 'A',
		'Website / Web-Anw.': 'EN 301 549 11.8.2',
		'SW offen': 'EN 301 549 11.8.2',
		'Autoren-werkzeug': 'x',
	},
	{
		'Nr.': '12',
		Abschnitt: '10.2.4.2',
		'Titel der Anforderung': 'Fx-12 Dokumenttitel',
		Anforderung: 'Dokumente haben einen aussagekräftigen Titel.',
		'WCAG-Abschnitt': '2.4.2',
		'A, AA, AAA': 'A',
		Dokumente: 'EN 301 549 10.2.4.2',
		Basic: 'x',
		Informativ: 'x',
		'Anm. Abschnitt 10': 'Gilt auch für Office-Dokumente.',
	},
	// Ist-Verhalten: Leere Excel-Zellen kommen als `null` an, validateTuple() prüft aber auf ''.
	// Eine Zeile ohne Anforderungstext wird daher importiert und ohne Beschreibung angezeigt.
	{
		'Nr.': '13',
		Abschnitt: '9.3.3.2',
		'Titel der Anforderung': 'Fx-13 Ohne Anforderungstext',
		'WCAG-Abschnitt': '3.3.2',
		'A, AA, AAA': 'A',
		'Website / Web-Anw.': 'EN 301 549 9.3.3.2',
		Basic: 'x',
	},
];

export const buildKatalogXlsx = async (): Promise<Buffer> => {
	const preamble = [[{ value: 'Standardanforderungskatalog Barrierefreiheit – Testdaten' }], [{ value: 'Stand: Fixture' }], [null]];
	const header = HEADERS.map((value) => ({ value }));
	const body = ROWS.map((row) => HEADERS.map((h) => (row[h] ? { value: row[h] } : null)));
	return writeExcelFile([...preamble, header, ...body], { sheet: SHEET_NAME }).toBuffer();
};
