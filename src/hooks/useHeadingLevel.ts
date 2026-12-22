import { createContext, useContext } from 'react';

type BaseLevel = 1 | 2 | 3 | 4 | 5 | 6;
/** 0 zeigt KoliBri als fetten Text ohne Überschrift. */
type HeadingLevel = 0 | BaseLevel;

/**
 * Ebene des App-Titels. Beim Einbinden setzt der Host-Knoten sie mit `data-heading-level` (1–6), damit die Überschriften
 * der App unter die der umgebenden Seite passen. Ohne Angabe steht der Titel auf Ebene 1.
 */
const HeadingLevelContext = createContext<BaseLevel>(1);

export const HeadingLevelProvider = HeadingLevelContext.Provider;

export const parseHeadingLevel = (value?: string): BaseLevel => {
	const level = Number(value);
	return Number.isInteger(level) && level >= 1 && level <= 6 ? (level as BaseLevel) : 1;
};

/**
 * Liefert die Ebene einer Überschrift `depth` Stufen unter dem App-Titel (0 = App-Titel). Tiefer als h6 gibt es in HTML
 * nicht: Dann kommt 0 zurück und der Text erscheint fett, aber nicht als Überschrift.
 */
export const useHeadingLevel = () => {
	const base = useContext(HeadingLevelContext);
	return (depth: number): HeadingLevel => {
		const level = base + depth;
		return level <= 6 ? (level as BaseLevel) : 0;
	};
};
