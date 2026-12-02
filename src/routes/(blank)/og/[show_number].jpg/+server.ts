import { error } from '@sveltejs/kit';
import { parse_show_number } from '#lib/utils/parse_show_number.ts';
import { get_og_image, og_image_response, og_show_image_key } from '$server/og/og_image';

// An episode's share image: /og/1060.jpg. Other pages' are at /og/page.jpg.
export async function GET({ url, params }) {
	const show_number = parse_show_number(params.show_number);
	const key = show_number === null ? null : await og_show_image_key(show_number);
	if (show_number === null || key === null) error(404, 'Show not found');

	return og_image_response(await get_og_image(key, `${url.origin}/og/${show_number}`));
}
