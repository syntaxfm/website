import { error } from '@sveltejs/kit';
import { parse_show_number } from '#lib/utils/parse_show_number.ts';
import { load_og_show } from '$server/og/og_image';

export const load = async function ({ setHeaders, params }) {
	setHeaders({
		'cache-control': 'max-age=240'
	});

	// If its a regular Page, we can just return the props
	const title = params.show_number_or_title;
	const show_number = parse_show_number(title);
	if (show_number === null) {
		return {
			show: {
				isPage: true,
				title,
				number: 0,
				slug: ''
			}
		};
	}
	// If its a Show, we need to return the show from the DB
	const show = await load_og_show(show_number);
	if (!show) error(404, 'Show not found');
	return { show };
};
