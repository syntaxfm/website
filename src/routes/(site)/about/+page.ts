import type { PageLoad } from './$types';

export const load: PageLoad = () => ({
	meta: {
		title: 'About Syntax',
		description:
			'Meet Wes Bos, Scott Tolinski, CJ Reynolds and the team behind Syntax, the podcast and YouTube channel for web developers.'
	}
});
