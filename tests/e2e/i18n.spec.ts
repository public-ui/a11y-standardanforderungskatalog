import { expect, test } from '@playwright/test';

import initLocales, { t, textList } from '../../src/services/i18n';

const originalFetch = globalThis.fetch;
const originalWarn = console.warn;
let warnings: unknown[] = [];

test.beforeEach(async () => {
	warnings = [];
	console.warn = (message: unknown) => warnings.push(message);
	const texts = {
		title: 'Titel',
		errors: { description: 'Klicken Sie auf "{{label}}" oder {{other}}.' },
		intro: ['Erster Absatz', 'Zweiter Absatz'],
	};
	globalThis.fetch = () => Promise.resolve(Response.json(texts));
	await initLocales();
});

test.afterEach(() => {
	globalThis.fetch = originalFetch;
	console.warn = originalWarn;
});

test('t() liefert Texte und ersetzt nur übergebene Platzhalter', () => {
	expect(t('title')).toBe('Titel');
	expect(t('errors.description', { label: 'Erstellen' })).toBe('Klicken Sie auf "Erstellen" oder {{other}}.');
	expect(warnings).toEqual([]);
});

test('t() liefert bei fehlenden Texten den Schlüssel und warnt', () => {
	expect(t('errors.unknown')).toBe('errors.unknown');
	expect(t('unknown.nested.key')).toBe('unknown.nested.key');
	expect(warnings).toEqual(['Missing translation key: errors.unknown', 'Missing translation key: unknown.nested.key']);
});

test('t() liefert für Gruppen und Listen den Schlüssel', () => {
	expect(t('errors')).toBe('errors');
	expect(t('intro')).toBe('intro');
});

test('textList() liefert Absätze, sonst eine leere Liste', () => {
	expect(textList('intro')).toEqual(['Erster Absatz', 'Zweiter Absatz']);
	expect(textList('title')).toEqual([]);
	expect(textList('unknown')).toEqual([]);
	expect(warnings).toEqual(['Missing translation key: unknown']);
});
