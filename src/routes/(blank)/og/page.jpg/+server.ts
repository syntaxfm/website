import { error } from '@sveltejs/kit';
import { parse_page_path } from '#lib/utils/parse_page_path.ts';
import {
	get_og_image,
	load_page_title,
	og_image_response,
	og_page_image_key
} from '$server/og/og_image';

// A page's share image (Meta.svelte): /og/page.jpg?path=/guest/wes-bos draws that page's title.
// A path that isn't a page gets a 404, so nothing but a real page's title is ever drawn.
export async function GET({ url, fetch }) {
	const path = parse_page_path(url.searchParams.get('path'));
	const title = path === null ? null : await load_page_title(fetch, path);
	if (path === null || title === null) error(404, 'Page not found');

	const page_url = `${url.origin}/og/page?path=${encodeURIComponent(path)}`;
	return og_image_response(await get_og_image(await og_page_image_key(title), page_url));
}
