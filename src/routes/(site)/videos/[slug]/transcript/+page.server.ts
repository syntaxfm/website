import { error } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import { db } from '$server/db/client';
import { edge_cached } from '$server/edge_cache';
import { released_content_clause } from '$server/content/released';
import { content } from '$server/db/schema';
import type { PageServerLoad } from './$types';

// YouTube's captions, shaped for Transcript.svelte, like an episode's
async function load_video_passages(slug: string) {
	const row = await db.query.content.findFirst({
		where: and(eq(content.slug, slug), eq(content.type, 'VIDEO'), released_content_clause()),
		columns: {},
		with: {
			transcript: {
				columns: {},
				with: {
					utterances: {
						columns: { start: true, end: true, transcript_value: true },
						orderBy: (utterance, { asc }) => [asc(utterance.start)]
					}
				}
			}
		}
	});
	return (row?.transcript?.utterances ?? []).map((utterance) => ({
		transcript: utterance.transcript_value,
		start: utterance.start,
		end: utterance.end
	}));
}

export const load: PageServerLoad = async ({ params, parent }) => {
	// An old or missing video redirects or 404s in the layout first
	await parent();

	const passages = await edge_cached(
		`video-passages-1-${params.slug}`,
		{ fresh_seconds: 60 * 5, stale_seconds: 60 * 60 * 24 },
		() => load_video_passages(params.slug)
	);
	if (passages.length === 0) error(404, 'No transcript for this video.');
	return { passages };
};
