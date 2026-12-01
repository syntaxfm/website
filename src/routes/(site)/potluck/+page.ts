import type { PageLoad } from './$types';

export const load: PageLoad = () => ({
	meta: {
		title: 'Ask a Potluck Question',
		description:
			'Ask Syntax your web development question. Wes, Scott and CJ answer listener questions on the podcast’s Potluck episodes.'
	}
});
