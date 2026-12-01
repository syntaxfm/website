import type { PageLoad } from './$types';

export const load: PageLoad = () => ({
	meta: {
		title: 'Submit a Spooky Story',
		description:
			'Tell us your scariest web development story. The best ones are read out on Syntax’s Spooky Stories episodes.'
	}
});
