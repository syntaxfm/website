import { error } from '@sveltejs/kit';
import { browse_indexing, read_browse_filters } from './browse_filters';
import { count_browse_items, get_browse_topics } from './videos.remote';
import type { PageServerLoad } from './$types';

const LIST_TITLES = {
	all: 'Syntax Episodes and Videos',
	podcast: 'Syntax Podcast Episodes',
	live: 'Syntax Live Episodes',
	video: 'Syntax Videos'
};

export const load: PageServerLoad = async ({ url }) => {
	const filters = read_browse_filters(url.searchParams);
	const { type, topic, order, page, per_page } = filters;
	// The page uses the same queries, so it can reuse these results.
	const [total, topics] = await Promise.all([
		count_browse_items({ type, topic, order }),
		topic ? get_browse_topics() : []
	]);
	if (page > 1 && page > Math.ceil(total / per_page)) error(404, 'Not found');

	const { path, noindex } = browse_indexing(filters, total);
	const topic_name =
		topics.find((item) => item.slug === topic)?.name ?? topic?.replaceAll('-', ' ');
	const title = LIST_TITLES[type] + (topic_name ? ` about ${topic_name}` : '');
	return {
		meta: {
			title: page > 1 ? `${title} - Page ${page}` : title,
			description:
				type === 'all' && !topic
					? 'Every Syntax podcast episode and video, newest first: JavaScript, TypeScript, CSS, frameworks, AI engineering, coding agents, and more with Wes Bos, Scott Tolinski, and CJ Reynolds.'
					: `Browse ${title} with Wes Bos, Scott Tolinski, and CJ Reynolds.`,
			canonical: `${url.origin}${path}`,
			noindex
		}
	};
};
