import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { createHashRouter, redirect, RouterProvider, type LoaderFunctionArgs } from 'react-router-dom';

import { KolHeading, KolLink } from '@public-ui/react';

import packageJson from '../../package.json';
import { Catalog } from '../data/catalog';
import { RequirenmentSetup } from '../data/setup';
import { useHeadingLevel } from '../hooks/useHeadingLevel';
import configurationService from '../services/configuration';
import { Configurator } from './Configurator';

const scrollToTop = () => {
	setTimeout(() => {
		window.scrollTo({
			behavior: 'smooth',
			left: 0,
			top: 0,
		});
	}, 500);
	setTimeout(() => {
		// Wer schon per Tastatur unterwegs ist, soll seinen Fokus behalten.
		if (document.activeElement === document.body) {
			(document.querySelector('kol-details') as HTMLElement)?.focus();
		}
	}, 500);
};

const router = createHashRouter([
	{
		path: '/',
		loader: () => {
			scrollToTop();
			return {};
		},
		element: <Configurator />,
	},
	{
		path: '/results',
		// Erst bei Bedarf laden: Das Lesen der Excel-Datei braucht die Startseite nicht.
		lazy: async () => {
			const [{ Results }, { default: DataService }] = await Promise.all([import('./Results'), import('../services/data')]);
			return {
				Component: Results,
				loader: async ({ request }: LoaderFunctionArgs) => {
					const url = new URL(request.url);
					const q = url.searchParams;

					const dataService = new DataService();
					// Beim direkten Aufruf der Ergebnisliste startet der Loader, bevor die Konfiguration geladen ist.
					await Promise.all([dataService.loadData(), configurationService.init()]);

					scrollToTop();

					return { catalog: new Catalog(RequirenmentSetup.fromQueryParams(q), dataService) };
				},
			};
		},
	},
	{
		// 404
		path: '*',
		loader: () => {
			return redirect('/');
		},
	},
]);

export const App: FC = () => {
	const { t } = useTranslation();
	const level = useHeadingLevel();

	return (
		<div className="p-4">
			<div className="p-4 shadow-lg rounded flex flex-col gap-2">
				<KolHeading className="border-0 border-b border-style-solid mb-2 pb-2 border-gray-400 block" _label={t('appTitle')} _level={level(0)}></KolHeading>
				<RouterProvider router={router} />
			</div>
			<footer className="m-6 mb-0 text-gray-500 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-center sm:justify-between">
				<a className="kolibri-brand" href="https://public-ui.github.io">
					<span className="kolicon-kolibri kolibri-brand-bird" aria-hidden="true"></span>
					<span className="kolibri-brand-name">KoliBri</span>
					<span className="kolibri-brand-suffix">powered</span>
				</a>
				<span>
					Technische Realisierung vom <KolLink _href="https://itzbund.de" _label="ITZBund" />
				</span>
				<span>Version {packageJson.version}</span>
			</footer>
		</div>
	);
};
