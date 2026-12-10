import { error } from '@sveltejs/kit';
import { is_filtered_view, read_browse_filters } from './browse_filters';
import { count_browse_items } from './videos.remote';
import type { PageServerLoad } from './$types';

// Page 2 onwards is its own canonical page; the filters (type, topic, order, perPage) are not
export const load: PageServerLoad = async ({ url }) => {
	const { type, topic, order, page, per_page } = read_browse_filters(url.searchParams);
	// The page asks for the same count, which this request has already answered
	const total = await count_browse_items({ type, topic, order });
	if (page > 1 && page > Math.ceil(total / per_page)) error(404, 'Not found');

	return {
		meta: {
			title: `Syntax Episodes and Videos${page > 1 ? ` - Page ${page}` : ''}`,
			description:
				'Every Syntax podcast episode and video, newest first: JavaScript, TypeScript, CSS, frameworks, AI engineering, coding agents, and more with Wes Bos, Scott Tolinski, and CJ Reynolds.',
			canonical: `${url.origin}${url.pathname}${page > 1 ? `?page=${page}` : ''}`,
			noindex: is_filtered_view(url.searchParams)
		}
	};
};
