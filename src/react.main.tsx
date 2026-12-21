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
 */
const patchKern: typeof KERN_V2 = (patch) =>
	patch(
		'kern-v2',
		{
			'KOL-INPUT-CHECKBOX': `.kol-checkbox--variant-default:not(.kol-checkbox--checked, .kol-checkbox--indeterminate) .kol-icon { display: none; }
				.kol-input-checkbox__field-control--variant-default { align-items: start; }
				.kol-input-checkbox__field-control--variant-default .kol-field-control__label { align-items: start; }
				.kol-input-checkbox__field-control--variant-default .kol-field-control__label-text { padding-top: 12px; }
				.kol-input-checkbox--variant-default .kol-form-field__hint { order: 4; padding: 0 0 0 calc(60 * 1rem / var(--kolibri-root-font-size, 16)); }`,
		},
		{ append: true },
	);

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
