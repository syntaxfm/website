import { error } from '@sveltejs/kit';
import { parse_page_path } from '#lib/utils/parse_page_path.ts';
import { load_page_title } from '$server/og/og_image';

// Any other page's share image is a screenshot of this page (og_image.ts): the title of the page
// at ?path=, read from that page, never text from the address
export const load = async function ({ setHeaders, url, fetch }) {
	setHeaders({
		'cache-control': 'max-age=240'
	});

	const path = parse_page_path(url.searchParams.get('path'));
	const title = path === null ? null : await load_page_title(fetch, path);
	if (title === null) error(404, 'Page not found');
	return { show: { isPage: true, title, number: 0, slug: '' } };
};
