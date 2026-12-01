import * as v from 'valibot';
import { error } from '@sveltejs/kit';
import { and, desc, eq, sql } from 'drizzle-orm';
import { query } from '$app/server';
import { db } from '$server/db/client';
import {
	aiShowNote,
	aiSummaryEntry,
	content,
	content_tags,
	show,
	tag,
	transcript
} from '$server/db/schema';
import { edge_cached } from '$server/edge_cache';
import { feed_card_query } from '#lib/feed/feed_queries.ts';
import {
	pick_key_moments,
	TAG_PAGE_SIZE,
	whole_word_pattern,
	type KeyMomentRow
} from '#lib/seo/hubs.ts';
import { released_show_clause, with_complete_show } from '$server/content/released';

// Moments are picked one per episode from the newest matches, so a handful of rows is plenty
const KEY_MOMENT_LIMIT = 5;
const KEY_MOMENT_CANDIDATES = 60;

// Transcript topics (AI summary entries) that name the tag, in this tag's released episodes that
// have a transcript, newest episode first
function find_key_moments(slug: string, name: string): Promise<KeyMomentRow[]> {
	return db
		.select({
			show_number: show.number,
			show_slug: show.slug,
			show_title: show.title,
			time: aiSummaryEntry.time,
			text: aiSummaryEntry.text
		})
		.from(tag)
		.innerJoin(content_tags, eq(content_tags.tag_id, tag.id))
		.innerJoin(content, eq(content.id, content_tags.content_id))
		.innerJoin(show, eq(show.content_id, content.id))
		.innerJoin(transcript, eq(transcript.content_id, content.id))
		.innerJoin(aiShowNote, eq(aiShowNote.content_id, content.id))
		.innerJoin(aiSummaryEntry, eq(aiSummaryEntry.show_note_id, aiShowNote.id))
		.where(
			and(
				eq(tag.slug, slug),
				released_show_clause(),
				sql`${aiSummaryEntry.text} ~* ${whole_word_pattern(name)}`
			)
		)
		.orderBy(desc(show.date), aiSummaryEntry.id)
		.limit(KEY_MOMENT_CANDIDATES)
		.then((rows) =>
			rows.flatMap(({ show_number, ...row }) =>
				show_number === null ? [] : [{ ...row, show_number }]
			)
		);
}

const tag_page_schema = v.object({
	slug: v.string(),
	page: v.pipe(v.number(), v.integer(), v.minValue(1))
});

// Edge cached like the Home feed, every item at once. The tag and its content are asked for at once:
// each query is a ~100 ms round trip to the database.
export const get_content_by_tag = query(tag_page_schema, async ({ slug, page }) => {
	const data = await edge_cached(
		`tag-feed-2-${slug}`,
		{ fresh_seconds: 60 * 5, stale_seconds: 60 * 60 * 24 },
		async () => {
			const [tag_row, items] = await Promise.all([
				db.query.tag.findFirst({
					columns: { name: true, slug: true },
					where: (t, { eq }) => eq(t.slug, slug)
				}),
				db.query.content.findMany({
					...feed_card_query,
					where: (c, { and, eq, inArray, lte }) =>
						and(
							eq(c.status, 'PUBLISHED'),
							// Scheduled episodes are published ahead of their date
							lte(c.published_at, new Date()),
							inArray(
								c.id,
								db
									.select({ id: content_tags.content_id })
									.from(content_tags)
									.innerJoin(tag, eq(tag.id, content_tags.tag_id))
									.where(eq(tag.slug, slug))
							)
						),
					orderBy: (c, { desc }) => [desc(c.published_at)]
				})
			]);
			// Needs the tag's name, so it waits for the first two
			const key_moments = tag_row
				? pick_key_moments(await find_key_moments(slug, tag_row.name), KEY_MOMENT_LIMIT)
				: [];
			return { tag: tag_row ?? null, items: items.map(with_complete_show), key_moments };
		}
	);

	if (!data.tag) error(404, 'Tag not found');
	const start = (page - 1) * TAG_PAGE_SIZE;
	if (page > 1 && start >= data.items.length) error(404, 'Not found');
	return {
		tag: data.tag,
		items: data.items.slice(start, start + TAG_PAGE_SIZE),
		total: data.items.length,
		episode_count: data.items.filter((item) => item.type === 'PODCAST').length,
		video_count: data.items.filter((item) => item.type === 'VIDEO').length,
		// The newest of everything, whichever page this is
		latest: data.items[0] ?? null,
		key_moments: data.key_moments
	};
});
