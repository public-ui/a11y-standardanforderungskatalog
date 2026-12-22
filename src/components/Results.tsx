import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useLoaderData, useNavigate } from 'react-router-dom';

import { KolButton, KolDetails, KolHeading, KolInputCheckbox } from '@public-ui/react';

import { Catalog } from '../data/catalog';
import { ResultItem } from './ResultItem';
import { MdText } from './MdText';
import { useTitle } from '../hooks/useTitle';
import { useTextList } from '../hooks/useTextList';
import { useHeadingLevel } from '../hooks/useHeadingLevel';

/** Erst beim Klick laden: Die Exporte bringen eigene Bibliotheken für Markdown und CSV mit. */
const download = async (type: 'html' | 'csv', catalog: Catalog) => {
	const { CsvExporter, HtmlExporter } = await import('../services/exporter');
	new (type === 'html' ? HtmlExporter : CsvExporter)(catalog).download();
};

export const Results: FC = () => {
	const { catalog } = useLoaderData<{ catalog: Catalog }>();

	const { t } = useTranslation();
	const level = useHeadingLevel();
	const navigate = useNavigate();
	const [showExplanations, setShowExplanations] = React.useState(true);
	useTitle('Standardanforderungskatalog Anforderungsliste | BMI');

	const textList = useTextList();
	const description = textList('results.description.text');

	const [expandStates, setExpandStates] = React.useState<boolean[]>(catalog.data.map(() => false));
	const allExpandedState = React.useMemo(() => {
		return expandStates.every((x) => x) ? true : expandStates.every((x) => !x) ? false : null;
	}, [expandStates]);
	const collapseAll = () => setExpandStates([...expandStates.map((_) => false)]);
	const expandAll = () => setExpandStates([...expandStates.map((_) => true)]);
	const setExpandedStateAt = (expanded: boolean, index: number) => {
		expandStates[index] = expanded;
		return setExpandStates([...expandStates]);
	};

	return (
		<>
			<KolDetails
				className="mb-4"
				_label={t('results.description.headline')}
				_open={showExplanations}
				_on={{ onToggle: (_, o: boolean) => setShowExplanations(o) }}
			>
				<MdText textBlocks={description} />
			</KolDetails>
			<ul className="flex flex-wrap gap-2 flex-justify-center list-none" aria-label={t('results.toolbar.desc')}>
				<li className="p-0 m-0">
					<KolButton className="w-full" _label={t('results.export.html')} _on={{ onClick: () => void download('html', catalog) }} />
				</li>
				<li className="p-0 m-0">
					<KolButton className="w-full" _label={t('results.export.csv')} _on={{ onClick: () => void download('csv', catalog) }} />
				</li>
			</ul>
			<div className="flex flex-col gap-2">
				<div className="flex flex-justify-between">
					<KolHeading _label={t('results.requirementList')} _level={level(1)} />
					<KolInputCheckbox
						_label={t('results.toolbar.all-expanded')}
						_variant="switch"
						_indeterminate={allExpandedState === null}
						_checked={allExpandedState === true}
						_value={'expanded'}
						_icons={{
							unchecked: 'kolicon kolicon-cross',
							checked: 'kolicon kolicon-check',
							indeterminate: 'kolicon kolicon-minus',
						}}
						_on={{
							onChange: () => {
								if (allExpandedState !== true) {
									expandAll();
								} else {
									collapseAll();
								}
							},
						}}
					/>
				</div>
				{catalog.data.map((d, index) => (
					<ResultItem key={index} data={d} catalog={catalog} expanded={expandStates[index]} onExpandToggled={(e) => setExpandedStateAt(e, index)} />
				))}
			</div>
			<div className="text-center">
				<KolButton
					className="w-full sm:w-auto"
					_label={t('results.back')}
					_on={{
						onClick: () =>
							void navigate({
								pathname: '/',
							}),
					}}
					_variant="primary"
				/>
			</div>
		</>
	);
};
