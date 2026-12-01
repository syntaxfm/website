import type { PageLoad } from './$types';

export const load: PageLoad = () => ({
	meta: {
		title: 'Sick Picks',
		description:
			'Every Sick Pick from the Syntax podcast: the gadgets, tools, books and gear Wes, Scott, CJ and their guests recommend.'
	}
});
