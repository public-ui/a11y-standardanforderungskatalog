import { FC } from 'react';
import { KolLink } from '@public-ui/react';
import { parseMarkdown, type Segment } from '../services/markdown';
import { GlossaryText } from './GlossaryText';

type Props = {
	textBlocks: string[];
};

const renderSegments = (segments: Segment[]) =>
	segments.map(({ lang, parts }, index) => {
		const content = parts.map(({ text, href }, i) =>
			href ? <KolLink key={`${index}-${i}`} _href={href} _label={text} _target="blank"></KolLink> : <GlossaryText key={`${index}-${i}`} text={text} />,
		);
		return lang ? (
			<span key={index} lang={lang}>
				{content}
			</span>
		) : (
			content
		);
	});

export const MdText: FC<Props> = ({ textBlocks }) => (
	<>
		{parseMarkdown(textBlocks).map(({ type: Tag, items }, i) =>
			Tag === 'p' ? (
				<p key={i}>{renderSegments(items[0])}</p>
			) : (
				<Tag key={i}>
					{items.map((item, i2) => (
						<li key={i2}>{renderSegments(item)}</li>
					))}
				</Tag>
			),
		)}
	</>
);
