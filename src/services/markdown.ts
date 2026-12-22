/** Text oder Link. `href` ist nur bei http(s)-Adressen gesetzt, alles andere bleibt Text. */
export type Inline = { text: string; href?: string };

/** Abschnitt einer Zeile, englische Abschnitte sind im Katalog mit `<en>…</en>` markiert. */
export type Segment = { lang?: 'en'; parts: Inline[] };

/** Absatz (genau ein Eintrag) oder Liste (ein Eintrag je Punkt). */
export type Block = { type: 'p' | 'ol' | 'ul'; items: Segment[][] };

const parseLinks = (text: string): Inline[] =>
	// split() liefert abwechselnd Text, Link-Titel und Link-Adresse: https://regex101.com/r/1XpBTD/1
	text.split(/\[([^[]*?)]\((.*?)\)/).flatMap((part, index, all): Inline[] => {
		if (index % 3 === 1) {
			const href = all[index + 1];
			return [/^https?:\/\//i.test(href) ? { text: part, href } : { text: part }];
		}
		return index % 3 === 0 && part !== '' ? [{ text: part }] : [];
	});

const parseLine = (line: string): Segment[] =>
	line.split(/<en>(.*?)<\/en>/).flatMap((part, index): Segment[] => {
		if (part === '') {
			return [];
		}
		return [index % 2 === 1 ? { lang: 'en', parts: parseLinks(part) } : { parts: parseLinks(part) }];
	});

/**
 * Zerlegt die im Katalog und in `locales/de.json` verwendete Teilmenge von Markdown: Absätze, einfache Listen und Links.
 * Jede Zeile ist ein eigener Absatz oder Listenpunkt.
 */
export const parseMarkdown = (lines: string[]): Block[] => {
	const blocks: Block[] = [];
	lines.forEach((line) => {
		const marker = /^(?:- |\d+[.)] )/.exec(line)?.[0];
		if (marker === undefined) {
			blocks.push({ type: 'p', items: [parseLine(line)] });
			return;
		}
		const type = marker === '- ' ? 'ul' : 'ol';
		const item = parseLine(line.substring(marker.length));
		const last = blocks.at(-1);
		if (last?.type === type) {
			last.items.push(item);
		} else {
			blocks.push({ type, items: [item] });
		}
	});
	return blocks;
};
