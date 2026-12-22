import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { register } from '@public-ui/components';
import { KERN_V2 } from '@public-ui/theme-kern';

import { App } from './components/App';
import { HeadingLevelProvider, parseHeadingLevel } from './hooks/useHeadingLevel';
import configurationService from './services/configuration';
import glossary from './services/glossary';
import initLocales from './services/i18n';

/**
 * - Das KERN-Theme blendet das Kreuz nicht angehakter Checkboxen nicht aus, sie wirken dadurch ausgewählt.
 * - Es setzt Hinweise über die Checkbox. Unterschiedlich lange Hinweise verschieben sie dann innerhalb einer Zeile,
 *   daher stehen sie hier unter der Beschriftung, eingerückt um Checkbox (44px) und Abstand (16px).
 * - Sein Switch (graue Fläche ohne Rahmen) sieht anders aus als die Checkbox. Hier hat er deren Rahmen, Fläche,
 *   Hover- und Fokusstil, bleibt aber rund. Der Schieber ist dunkel wie das Häkchen.
 * - Es zentriert die Checkbox neben umbrechenden Beschriftungen, hier steht sie immer neben der ersten Zeile.
 * - Es gibt Links eine feste Schriftgröße und eine eigene Box. Im Fließtext sitzen sie dadurch zu hoch und reißen den
 *   Zeilenabstand auf, hier übernehmen sie Größe und Zeilenhöhe des Textes und brechen mit ihm um.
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
				.kol-checkbox--variant-switch .kol-input { width: calc(56 * 1rem / var(--kolibri-root-font-size, 16)); min-width: calc(56 * 1rem / var(--kolibri-root-font-size, 16)); height: var(--kern-metric-dimension-large); background-color: var(--kern-color-form-input-background); border: var(--kern-metric-border-width-default) solid var(--kern-color-form-input-border); border-radius: 9999px; outline: 0; }
				.kol-checkbox--variant-switch .kol-input:not(:disabled):hover { box-shadow: inset 0 0 0 var(--kern-metric-border-width-default) var(--kern-color-form-input-border); border: var(--kern-metric-border-width-default) solid var(--kern-color-form-input-border); outline: 0; }
				.kol-checkbox--variant-switch .kol-input:not(:disabled):is(:focus, :focus-visible) { box-shadow: 0 0 0 var(--kern-metric-border-width-bold) var(--kern-color-form-input-border); border: var(--kern-metric-border-width-default) solid transparent; }
				.kol-checkbox--variant-switch .kol-input::before { top: var(--kern-metric-border-width-default); left: var(--kern-metric-border-width-default); width: calc(24 * 1rem / var(--kolibri-root-font-size, 16)); height: calc(24 * 1rem / var(--kolibri-root-font-size, 16)); background-color: var(--kern-color-form-input-border); border-radius: 50%; }
				.kol-checkbox--variant-switch .kol-input:checked::before { transform: translateX(calc(24 * 1rem / var(--kolibri-root-font-size, 16))); }
				.kol-checkbox--variant-switch .kol-input:indeterminate::before { transform: translateX(calc(12 * 1rem / var(--kolibri-root-font-size, 16))); }
				.kol-checkbox--variant-switch .kol-icon { top: 50%; left: calc(4 * 1rem / var(--kolibri-root-font-size, 16)); width: calc(24 * 1rem / var(--kolibri-root-font-size, 16)); height: calc(24 * 1rem / var(--kolibri-root-font-size, 16)); transform: translateY(-50%); color: var(--kern-color-layout-text-inverse); }
				.kol-checkbox--variant-switch.kol-checkbox--checked .kol-icon { transform: translate(calc(24 * 1rem / var(--kolibri-root-font-size, 16)), -50%); }
				.kol-checkbox--variant-switch.kol-checkbox--indeterminate .kol-icon { transform: translate(calc(12 * 1rem / var(--kolibri-root-font-size, 16)), -50%); }
				@media (forced-colors: active) { .kol-checkbox--variant-switch .kol-input::before { background-color: CanvasText; } .kol-checkbox--variant-switch .kol-icon { color: Canvas; } }`,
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
					<HeadingLevelProvider value={parseHeadingLevel(htmlElement.dataset.headingLevel)}>
						<App />
					</HeadingLevelProvider>
				</StrictMode>,
			);
		}
	} catch (e) {
		console.error(e);
	}
})();
