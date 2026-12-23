import React, { FC } from 'react';
import { useNavigate } from 'react-router-dom';

import type { ErrorListPropType } from '@public-ui/components';
import { KolButton, KolDetails, KolForm, KolHeading, KolInputCheckbox } from '@public-ui/react';

import { RequirenmentSetup } from '../data/setup';
import configurationService from '../services/configuration';
import { Introduction } from './Introduction';
import { useTitle } from '../hooks/useTitle';
import { useHeadingLevel } from '../hooks/useHeadingLevel';
import { t } from '../services/i18n';

/** Sprungziele der Fehlerliste: jeweils die erste Checkbox des Bereichs. */
const FIRST_KIND_ID = 'standardanforderungskatalog-erste-art';
const FIRST_PROPERTY_ID = 'standardanforderungskatalog-erste-eigenschaft';

export const Configurator: FC = () => {
	const [errors, setErrors] = React.useState<ErrorListPropType[]>([]);
	const level = useHeadingLevel();
	const navigate = useNavigate();
	const [showExplanations, setShowExplanations] = React.useState(true);
	const [showKindHints, setShowKindHints] = React.useState(false);
	const [showPropertyHints, setShowPropertyHints] = React.useState(false);

	const refForm = React.useRef<HTMLKolFormElement>(null);

	const setup = React.useMemo<RequirenmentSetup>(
		() => new RequirenmentSetup(configurationService.lastKindOptionKeys, configurationService.lastSolutionProperties),
		[],
	);
	useTitle('Standardanforderungskatalog für die Barrierefreiheit | BMI');

	return (
		<>
			<KolDetails
				className="mb-4"
				_label={t('configurator.explanations')}
				_open={showExplanations}
				_on={{ onToggle: (_, o: boolean) => setShowExplanations(o) }}
			>
				<Introduction />
			</KolDetails>
			<KolHeading _label={t('configurator.headline')} _level={level(1)}></KolHeading>
			<KolForm
				ref={refForm}
				_errorList={errors}
				_requiredText={''}
				_on={{
					onSubmit: () => {
						const errors: ErrorListPropType[] = [];
						if (setup.kinds.length === 0) {
							errors.push({ message: t('configurator.errors.noKind'), selector: `#${FIRST_KIND_ID}` });
						}
						if (Object.keys(setup.solutionProperties).length === 0) {
							errors.push({ message: t('configurator.errors.noProperty'), selector: `#${FIRST_PROPERTY_ID}` });
						}
						setErrors(errors);
						if (errors.length > 0) {
							void refForm.current?.focusErrorList();
						} else {
							void navigate({
								pathname: '/results',
								search: setup.toQueryParams().toString(),
							});
						}
					},
				}}
			>
				<div className="grid gap-4">
					<div className="multiple-choise">
						<KolHeading _label={t('configurator.kind.headline')} _level={level(2)}></KolHeading>
						<KolInputCheckbox
							className="my-2"
							_checked={showKindHints}
							_icons={{
								unchecked: 'kolicon kolicon-cross',
							}}
							_label={t(showKindHints ? 'configurator.showHints.checked' : 'configurator.showHints.unchecked')}
							_on={{ onChange: (_, v: any) => setShowKindHints(v === true) }}
							_value
							_variant="switch"
						/>
						<fieldset className="m-0 p-0">
							<legend className="m-0 px-0 py-2">{t('configurator.kind.hint')}</legend>
							<div className="option-grid mt-2">
								{Object.entries(configurationService.kindOptions).map(([key, kind], index) => (
									<div key={key}>
										<KolInputCheckbox
											id={index === 0 ? FIRST_KIND_ID : undefined}
											_on={{ onChange: (_: any, value: unknown) => setup.toggleKind(key, value as boolean) }}
											_checked={setup.kinds.includes(key)}
											_label={kind.label}
											_value={key}
											_hint={showKindHints ? kind.hint : ''}
										/>
									</div>
								))}
							</div>
						</fieldset>
					</div>
					<div className="multiple-choise">
						<KolHeading _label={t('configurator.properties.headline')} _level={level(2)}></KolHeading>
						<KolInputCheckbox
							className="mt-2"
							_checked={showPropertyHints}
							_icons={{
								unchecked: 'kolicon kolicon-cross',
							}}
							_label={t(showPropertyHints ? 'configurator.showHints.checked' : 'configurator.showHints.unchecked')}
							_on={{ onChange: (_, v: any) => setShowPropertyHints(v === true) }}
							_value
							_variant="switch"
						/>
						<fieldset className="m-0 p-0">
							<legend className="m-0 px-0 pt-4">{t('configurator.properties.hint')}</legend>
							<KolHeading _label={t('configurator.properties.functions')} _level={level(3)}></KolHeading>
							<div className="option-grid mt-2">
								{Object.getOwnPropertyNames(configurationService.solutionProperties)
									.filter((key) => !configurationService.strictSolutionOptions.includes(key))
									.map((key, index) => (
										<div key={key}>
											<KolInputCheckbox
												id={index === 0 ? FIRST_PROPERTY_ID : undefined}
												_on={{
													onChange: (_event: any, value: unknown) => setup.toggleSolutionProperty(key, value as boolean),
												}}
												_checked={!!setup.solutionProperties[key]}
												_label={configurationService.solutionProperties[key].label}
												_value={key}
												_hint={showPropertyHints ? configurationService.solutionProperties[key].hint : ''}
											/>
										</div>
									))}
							</div>
							<KolHeading _label={t('configurator.properties.additional')} _level={level(3)}></KolHeading>
							<div className="option-grid mt-2">
								{Object.getOwnPropertyNames(configurationService.solutionProperties)
									.filter((key) => configurationService.strictSolutionOptions.includes(key))
									.map((key) => (
										<div key={key}>
											<KolInputCheckbox
												_on={{
													onChange: (_event: any, value: unknown) => setup.toggleSolutionProperty(key, value as boolean),
												}}
												_checked={!!setup.solutionProperties[key]}
												_label={configurationService.solutionProperties[key].label}
												_value={key}
												_hint={showPropertyHints ? configurationService.solutionProperties[key].hint : ''}
											/>
										</div>
									))}
							</div>
						</fieldset>
					</div>
					<div className="text-center">
						<KolButton className="w-full sm:w-auto" _label={t('configurator.submit')} _type="submit" _variant="primary" />
					</div>
				</div>
			</KolForm>
		</>
	);
};
