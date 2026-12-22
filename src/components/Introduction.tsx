import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { useTextList } from '../hooks/useTextList';
import { MdText } from './MdText';
import { KolDetails } from '@public-ui/react';

export const Introduction: FC = () => {
	const [showExamples, setShowExamples] = React.useState(false);

	const { t } = useTranslation();
	const textList = useTextList();
	const texts = textList('introduction');
	if (texts.length === 0) {
		return <></>;
	}

	return (
		<div>
			<MdText textBlocks={texts} />

			<KolDetails _label={t('introExamples.title')} _open={showExamples} _on={{ onToggle: (_, o: boolean) => setShowExamples(o) }}>
				<KolDetails _label={t('introExamples.example1.title')}>
					<MdText textBlocks={textList('introExamples.example1.content')} />
				</KolDetails>
				<KolDetails _label={t('introExamples.example2.title')}>
					<MdText textBlocks={textList('introExamples.example2.content')} />
				</KolDetails>
				<KolDetails _label={t('introExamples.example3.title')}>
					<MdText textBlocks={textList('introExamples.example3.content')} />
				</KolDetails>
			</KolDetails>
		</div>
	);
};
