import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { register } from '@public-ui/components';
import { KERN_V2 } from '@public-ui/theme-kern';

import { App } from './components/App';
import configurationService from './services/configuration';
import glossary from './services/glossary';
import initLocales from './services/i18n';

/**
 * - Das KERN-Theme blendet das Kreuz nicht angehakter Checkboxen nicht aus, sie wirken dadurch ausgewählt.
 * - Es setzt Hinweise über die Checkbox. Unterschiedlich lange Hinweise verschieben sie dann innerhalb einer Zeile,
 *   daher stehen sie hier unter der Beschriftung, eingerückt um Checkbox (44px) und Abstand (16px).
 * - Es zentriert die Checkbox neben umbrechenden Beschriftungen, hier steht sie immer neben der ersten Zeile.
 * - Es gibt Links eine feste Schriftgröße und eine eigene Box. Im Fließtext sitzen sie dadurch zu hoch und reißen den
 *   Zeilenabstand auf, hier übernehmen sie Größe und Zeilenhöhe des Textes und brechen mit ihm um.
 * - Sein Schalter (Pille ohne Rand) sieht anders aus als die Checkboxen daneben. Hier übernimmt er deren Gestaltung:
 *   Bahn wie ein leeres Kästchen (32px hoch, Rand, heller Grund), Knopf als dunkles Quadrat mit Symbol (× aus, ✓ an).
 */
const patchKern: typeof KERN_V2 = (patch) =>
	patch(
		'kern-v2',
		{
			'KOL-INPUT-CHECKBOX': `.kol-checkbox--variant-default:not(.kol-checkbox--checked, .kol-checkbox--indeterminate) .kol-icon { display: none; }
				.kol-input-checkbox__field-control--variant-default { align-items: start; }
				.kol-input-checkbox__field-control--variant-default .kol-field-control__label { align-items: start; }
				.kol-input-checkbox__field-control--variant-default .kol-field-control__label-text { padding-top: 12px; }
				.kol-input-checkbox--variant-default .kol-form-field__hint { order: 4; padding: 0 0 0 calc(60 * 1rem / var(--kolibri-root-font-size, 16)); }
				.kol-checkbox--variant-switch { --switch-height: var(--kern-metric-dimension-large, 2rem); --switch-knob: calc(20 * 1rem / var(--kolibri-root-font-size, 16)); --switch-inset: calc((var(--switch-height) - var(--switch-knob)) / 2); --switch-width: calc(var(--switch-height) * 1.75); --switch-travel: calc(var(--switch-width) - 2 * var(--switch-inset) - var(--switch-knob)); font-size: inherit; }
				.kol-checkbox--variant-switch .kol-input { box-sizing: border-box; width: var(--switch-width); min-width: var(--switch-width); height: var(--switch-height); background: var(--kern-color-form-input-background, #f6f6f8); border: var(--kern-metric-border-width-default, 2px) solid var(--kern-color-form-input-border, #171a2b); border-radius: var(--kern-metric-border-radius-small, 2px); }
				.kol-checkbox--variant-switch .kol-input:checked { background: var(--kern-color-form-input-background, #f6f6f8); }
				.kol-checkbox--variant-switch .kol-input:not(:disabled):is(:hover, :focus, :focus-visible) { border: var(--kern-metric-border-width-default, 2px) solid var(--kern-color-form-input-border, #171a2b); }
				.kol-checkbox--variant-switch .kol-input::before { top: calc(var(--switch-inset) - var(--kern-metric-border-width-default, 2px)); left: calc(var(--switch-inset) - var(--kern-metric-border-width-default, 2px)); width: var(--switch-knob); height: var(--switch-knob); background-color: var(--kern-color-form-input-border, #171a2b); border-radius: var(--kern-metric-border-radius-small, 2px); }
				.kol-checkbox--variant-switch .kol-input:checked::before { transform: translateX(var(--switch-travel)); }
				.kol-checkbox--variant-switch .kol-input:indeterminate::before { transform: translateX(calc(var(--switch-travel) / 2)); }
				.kol-checkbox--variant-switch .kol-icon { top: var(--switch-inset); left: var(--switch-inset); width: var(--switch-knob); height: var(--switch-knob); align-items: center; justify-content: center; font-size: calc(16 * 1rem / var(--kolibri-root-font-size, 16)); color: var(--kern-color-form-input-background-inverted, #fff); transform: none; z-index: 1; }
				.kol-checkbox--variant-switch.kol-checkbox--checked .kol-icon { transform: translateX(var(--switch-travel)); }
				.kol-checkbox--variant-switch.kol-checkbox--indeterminate .kol-icon { transform: translateX(calc(var(--switch-travel) / 2)); }`,
			'KOL-LINK': `:host { display: inline; }
				.kol-link--inline, .kol-link--inline :is(.kol-link__interactive-element, .kol-link__text, .kol-span__container, .kol-span__label) { display: inline; padding: 0; font-size: inherit; line-height: inherit; }
				.kol-link--inline .kol-link__interactive-element .kol-span__label { text-decoration: underline; }
				.kol-link--inline .kol-link__icon { display: inline-block; margin-left: 0.2em; font-size: 1em; line-height: 1; vertical-align: -0.125em; }`,
		},
		{ append: true },
	);

// Nach einer neuen Auslieferung fehlen einer noch offenen Seite die alten, nachladbaren Dateien.
window.addEventListener('vite:preloadError', () => window.location.reload());

void (async () => {
	try {
		await register([KERN_V2, patchKern], []);

		const htmlElement: HTMLElement | null = document.querySelector<HTMLDivElement>('div#bmi-standardanforderungskatalog-app');
		if (htmlElement instanceof HTMLElement) {
			const root = createRoot(htmlElement);
			await Promise.all([configurationService.init(), initLocales(), glossary.init()]);
			root.render(
				<StrictMode>
					<App />
				</StrictMode>,
			);
		}
	} catch (e) {
		console.error(e);
	}
})();
