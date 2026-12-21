import { globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';

import subsetFont from 'subset-font';
import type { Plugin } from 'vite';

type Options = {
	/** Schriftschnitte, die nur für feste Texte gebraucht werden, z. B. `{ 'fira-sans/latin-700.css': 'KoliBri' }`. */
	fontTexts: Record<string, string>;
};

const COMPONENTS = resolve('node_modules/@public-ui/components/dist/components');
const THEME = resolve('node_modules/@public-ui/theme-kern/dist/index.mjs');
const FONT_CACHE = resolve('node_modules/.cache/slim-fonts');

const matches = (code: string, regex: RegExp) => [...code.matchAll(regex)].map((match) => match[1]);

/** Icon-Namen aus dem Code, nicht aus CSS-Regeln wie `.kolicon-check::before`. */
const iconNames = (code: string) => matches(code, /(?<![.\w])kolicon-(\w[\w-]*)/g);

/** Eigenständige Icon-Regeln. Regeln mit vorangestellten Selektoren bleiben unangetastet. */
const ICON_RULE = /(?<=[{}]\s*)(?:\[class\*=\\?" kolicon-\\?"\])?\.kolicon-([\w-]+)(?:::before)?\s*\{[^}]*\}/g;
const FONT_FACE = /@font-face\s*\{[^}]*\}/g;

/** Ermittelt die verwendeten KoliBri-Komponenten samt Abhängigkeiten und die Icons, die sie und die App nutzen. */
const findUsage = () => {
	const app = globSync('src/**/*.{ts,tsx}').map((file) => readFileSync(file, 'utf8'));
	const files = app
		.flatMap((code) => matches(code, /import \{([^}]*)\} from '@public-ui\/react'/g))
		.flatMap((names) => matches(names, /Kol(\w+)/g))
		.map((name) => `kol${name.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)}.js`);
	const seen = new Map<string, string>();
	const visit = (file: string) => {
		if (!seen.has(file)) {
			const code = readFileSync(resolve(COMPONENTS, file), 'utf8');
			seen.set(file, code);
			matches(code, /(?:from|import)\s*"\.\/([^"]+)"/g).forEach(visit);
		}
	};
	files.forEach(visit);

	const appIcons = new Set(app.flatMap(iconNames));
	return {
		tags: new Set([...seen.keys()].filter((file) => file.startsWith('kol-')).map((file) => file.slice(0, -3).toUpperCase())),
		appIcons,
		icons: new Set([...appIcons, ...[...seen.values()].flatMap(iconNames)]),
	};
};

const toChar = (value: string) => value.replace(/\\+u?([0-9a-f]{4})/i, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)));

/** Liest die Zuordnung von Icon-Namen zu Zeichen aus dem CSS. */
const readGlyphs = (css: string) =>
	new Map([...css.matchAll(/\.kolicon-([\w-]+)::before\s*\{\s*content:\s*\\?"([^";]+?)\\?"/g)].map(([, name, value]) => [name, toChar(value)]));

/**
 * Nimmt aus dem Produktions-Build, was die App nicht verwendet: Theme-CSS nicht genutzter KoliBri-Komponenten, nicht
 * genutzte Icons und Schriftformate für Browser, die die App ohnehin nicht ausführen (alles außer woff2).
 * Der Bedarf wird bei jedem Build aus dem Code ermittelt, neue Komponenten und Icons brauchen hier keine Anpassung.
 */
export const slim = ({ fontTexts }: Options): Plugin => {
	const usage = findUsage();
	const themeGlyphs = readGlyphs(readFileSync(THEME, 'utf8'));

	const dropUnusedIcons = (code: string) => code.replace(ICON_RULE, (rule, name: string) => (usage.icons.has(name) ? rule : ''));

	const writeSubset = async (cssFile: string, source: string, text: string) => {
		const target = resolve(FONT_CACHE, `${source.replace(/^.*\/|\.\w+$/g, '')}.woff2`);
		mkdirSync(FONT_CACHE, { recursive: true });
		writeFileSync(target, await subsetFont(readFileSync(resolve(dirname(cssFile), source)), text, { targetFormat: 'woff2' }));
		return relative(dirname(cssFile), target);
	};

	const fontFace = (family: string, url: string) =>
		`@font-face { font-family: '${family}'; src: url('${url}') format('woff2'); font-weight: normal; font-style: normal; font-display: block; }`;

	return {
		name: 'slim',
		apply: 'build',
		enforce: 'pre',
		async transform(code, id) {
			const file = id.split('?')[0];

			if (file.endsWith('/theme-kern/dist/index.mjs')) {
				const slimmed = code.replace(/^\s*'(KOL-[A-Z-]+)': css_\S+,$/gm, (entry, tag: string) => (usage.tags.has(tag) ? entry : ''));
				if (slimmed === code || themeGlyphs.size === 0) {
					this.error('Der Aufbau des KERN-Themes hat sich geändert, vite/slim.ts muss angepasst werden.');
				}
				return {
					code: dropUnusedIcons(slimmed)
						.replace(FONT_FACE, '')
						.replace(/\.icon-[\w-]+:before\{[^}]*\}/g, ''),
					map: null,
				};
			}

			if (file.includes('/@public-ui/components/dist/components/')) {
				return { code: dropUnusedIcons(code).replace(FONT_FACE, ''), map: null };
			}

			if (file.endsWith('/kolicons/style.css')) {
				// Das Theme zeichnet fast alle Icons mit seiner eigenen Schrift, hier bleiben die übrigen und die der App.
				const text = [...readGlyphs(code)]
					.filter(([name]) => usage.appIcons.has(name) || (usage.icons.has(name) && !themeGlyphs.has(name)))
					.map(([, glyph]) => glyph);
				return { code: dropUnusedIcons(code).replace(FONT_FACE, fontFace('kolicons', await writeSubset(file, 'kolicons.woff2', text.join('')))), map: null };
			}

			if (file.endsWith('/material-symbols-subset/style.css')) {
				const text = [...themeGlyphs].filter(([name]) => usage.icons.has(name)).map(([, glyph]) => glyph);
				return { code: fontFace('material-symbols-subset', await writeSubset(file, 'fonts/material-symbols-subset.ttf', text.join(''))), map: null };
			}

			if (file.includes('/@fontsource/') && file.endsWith('.css')) {
				const woff2Only = code.replace(/,\s*url\([^)]*\.woff\) format\('woff'\)/g, '');
				const text = Object.entries(fontTexts).find(([name]) => file.endsWith(name))?.[1];
				const source = /url\(([^)]*\.woff2)\)/.exec(woff2Only)?.[1];
				return { code: text && source ? woff2Only.replace(source, await writeSubset(file, source, text)) : woff2Only, map: null };
			}

			return null;
		},
	};
};
