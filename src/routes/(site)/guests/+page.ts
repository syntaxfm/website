import type { PageLoad } from './$types';

export const load: PageLoad = () => ({
	meta: {
		title: 'Guests',
		description:
			'Every guest on Syntax, the web development and AI engineering podcast: the people behind the frameworks and tools you use, and their episodes.'
	}
});
