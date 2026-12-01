import type { PageLoad } from './$types';

export const load: PageLoad = () => ({
	meta: {
		title: 'Guests',
		description:
			'Every guest on Syntax, the web development podcast: the people behind the frameworks and tools you use, and the episodes they were on.'
	}
});
