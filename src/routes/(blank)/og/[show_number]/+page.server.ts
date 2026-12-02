import { error } from '@sveltejs/kit';
import { parse_show_number } from '#lib/utils/parse_show_number.ts';
import { load_og_show } from '$server/og/og_image';

// An episode's share image is a screenshot of this page (og_image.ts)
export const load = async function ({ setHeaders, params }) {
	setHeaders({
		'cache-control': 'max-age=240'
	});

	const show_number = parse_show_number(params.show_number);
	const show = show_number === null ? null : await load_og_show(show_number);
	if (!show) error(404, 'Show not found');
	return { show };
};
