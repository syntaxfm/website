import { MIN_ITEMS_TO_INDEX_TAG, topic_description } from '#lib/seo/hubs.ts';
import { breadcrumb_schema, to_json_ld, topic_page_schema } from '#lib/seo/structured_data.ts';
import { read_page_number } from '#lib/utils/read_page_number.ts';
import { get_content_by_tag } from './tags.remote';
import type { PageServerLoad } from './$types';

// The page's search tags. The page asks for the same query, which this request has already
// answered, so it costs nothing more.
export const load: PageServerLoad = async ({ params, url }) => {
	const page = read_page_number(url.searchParams);
	const { tag, items, total, episode_count, video_count, latest } = await get_content_by_tag({
		slug: params.tag,
		page
	});
	const episodes = items.flatMap((item) =>
		item.type === 'PODCAST' && item.show ? [item.show] : []
	);
	const description = topic_description(
		tag.name,
		{ episodes: episode_count, videos: video_count },
		latest?.show?.title ?? (latest?.type === 'VIDEO' ? latest.title : null) ?? null
	);
	const path = `/tags/${params.tag}`;

	return {
		meta: {
			title: `${tag.name} episodes${page > 1 ? ` - Page ${page}` : ''}`,
			description: page > 1 ? `Page ${page}: ${description}` : description,
			// Page 2 onwards is its own canonical page, as on /videos
			canonical: `${url.origin}${path}${page > 1 ? `?page=${page}` : ''}`,
			noindex: total < MIN_ITEMS_TO_INDEX_TAG
		},
		schema_json: to_json_ld(
			topic_page_schema(
				{ name: tag.name, slug: params.tag, description },
				episodes,
				url.origin,
				episode_count
			),
			breadcrumb_schema(
				[
					{ name: 'Episodes and videos', path: '/videos' },
					{ name: tag.name, path }
				],
				url.origin
			)
		)
	};
};
