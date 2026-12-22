import { expect, test } from '@playwright/test';

import { parseMarkdown } from '../../src/services/markdown';

const text = (value: string) => [{ parts: [{ text: value }] }];

test('macht aus jeder Zeile einen Absatz', () => {
	expect(parseMarkdown(['Eins', 'Zwei'])).toEqual([
		{ type: 'p', items: [text('Eins')] },
		{ type: 'p', items: [text('Zwei')] },
	]);
});

test('fasst aufeinanderfolgende Listenpunkte gleicher Art zusammen', () => {
	expect(parseMarkdown(['- a', '- b', '1. c', '10. d', 'Text', '1) e', '2) f'])).toEqual([
		{ type: 'ul', items: [text('a'), text('b')] },
		{ type: 'ol', items: [text('c'), text('d')] },
		{ type: 'p', items: [text('Text')] },
		{ type: 'ol', items: [text('e'), text('f')] },
	]);
});

test('hält Striche und Zahlen im Text nicht für Listen', () => {
	expect(parseMarkdown(['-ohne Leerzeichen', '4,5:1', '9.1.1 Kapitel']).map(({ type }) => type)).toEqual(['p', 'p', 'p']);
});

test('erkennt Links mit Text davor und danach', () => {
	expect(parseMarkdown(['Siehe [A](https://a.example) und [B](http://b.example).'])[0].items[0]).toEqual([
		{
			parts: [{ text: 'Siehe ' }, { text: 'A', href: 'https://a.example' }, { text: ' und ' }, { text: 'B', href: 'http://b.example' }, { text: '.' }],
		},
	]);
});

test('zeigt Links ohne http(s)-Adresse als Text', () => {
	['', 'javascript:alert', 'data:text/html,x', '/pfad'].forEach((href) => {
		expect(parseMarkdown([`[Titel](${href})`])[0].items[0]).toEqual(text('Titel'));
	});
});

test('kennzeichnet englische Abschnitte, auch mit Links', () => {
	expect(parseMarkdown(['Ein <en>Screenreader [Info](https://a.example)</en> liest'])[0].items[0]).toEqual([
		{ parts: [{ text: 'Ein ' }] },
		{ lang: 'en', parts: [{ text: 'Screenreader ' }, { text: 'Info', href: 'https://a.example' }] },
		{ parts: [{ text: ' liest' }] },
	]);
});

test('lässt anderes HTML unverändert als Text stehen', () => {
	expect(parseMarkdown(['<b>x</b> < 510 mm &amp;'])[0].items[0]).toEqual(text('<b>x</b> < 510 mm &amp;'));
});
