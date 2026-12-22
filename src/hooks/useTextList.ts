import { useTranslation } from 'react-i18next';

/**
 * Liest Texte, die in `locales/de.json` als Liste von Absätzen stehen. Die Übersetzungen werden erst zur Laufzeit geladen,
 * `t()` kennt ihre Struktur nicht und liefert mit `returnObjects` nur einen allgemeinen Typ. Deshalb wird hier geprüft,
 * dass wirklich eine Liste von Texten ankommt; sonst gibt es eine leere Liste.
 */
export const useTextList = () => {
	const { t } = useTranslation();
	return (key: string): string[] => {
		const value: unknown = t(key, { returnObjects: true });
		return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
	};
};
