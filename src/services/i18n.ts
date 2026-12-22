type Translations = { [key: string]: string | string[] | Translations };

let translations: Translations = {};

/** Lädt die Texte zur Laufzeit, sie lassen sich so ohne neuen Build ändern. Muss vor dem ersten Rendern fertig sein. */
const initLocales = async () => {
	const response = await fetch('locales/de.json');
	translations = (await response.json()) as Translations;
};
export default initLocales;

const lookup = (key: string): unknown => {
	const value = key.split('.').reduce<unknown>((node, part) => (node as Translations | undefined)?.[part], translations);
	if (value === undefined) {
		console.warn(`Missing translation key: ${key}`);
	}
	return value;
};

/** Liefert den Text zum Schlüssel und ersetzt Platzhalter wie `{{label}}`. Fehlt der Text, kommt der Schlüssel zurück. */
export const t = (key: string, values: Record<string, string> = {}): string => {
	const text = lookup(key);
	return typeof text === 'string' ? text.replace(/{{(\w+)}}/g, (placeholder, name: string) => values[name] ?? placeholder) : key;
};

/** Liefert Texte, die in `locales/de.json` als Liste von Absätzen stehen. Sonst gibt es eine leere Liste. */
export const textList = (key: string): string[] => {
	const value = lookup(key);
	return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
};
