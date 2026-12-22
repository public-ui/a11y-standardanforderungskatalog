import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { register } from '@public-ui/components';
import { KERN_V2 } from '@public-ui/theme-kern';

import { App } from './components/App';
import { HeadingLevelProvider, parseHeadingLevel } from './hooks/useHeadingLevel';
import configurationService from './services/configuration';
import glossary from './services/glossary';
import initLocales from './services/i18n';

/** Das KERN-Theme blendet das Kreuz nicht angehakter Checkboxen nicht aus, sie wirken dadurch ausgewählt. */
const patchKern: typeof KERN_V2 = (patch) =>
	patch(
		'kern-v2',
		{
			'KOL-INPUT-CHECKBOX': `.kol-checkbox--variant-default:not(.kol-checkbox--checked, .kol-checkbox--indeterminate) .kol-icon { display: none; }`,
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
