import { error, redirect } from '@sveltejs/kit';
import { db } from '$server/db/client';
import { edge_cached } from '$server/edge_cache';
import { get_show_detail_query } from '$server/shows/shows_queries';
import { parse_show_number } from '#lib/utils/parse_show_number.ts';
import { episode_summary } from '#lib/seo/description.ts';
import { transcript_markdown } from '#lib/transcript/transcript_markdown.ts';
import {
	getSlimUtterances,
	GUEST,
	people_on_show,
	remove_flagging_utterances
} from '#lib/transcript/utils.ts';
import type { RequestHandler } from './$types';
import { is_released } from '$server/content/released';

// The transcript as Markdown, for AI agents: /show/{number}/{slug}/transcript.md. Same passages
// and speaker names as the HTML page, each line linking to its passage there.

async function load_transcript_source(show_number: number) {
	const [show_row, episode] = await Promise.all([
		db.query.show.findFirst(get_show_detail_query(show_number)),
		db.query.show.findFirst({
			where: (shows, { eq }) => eq(shows.number, show_number),
			columns: {},
			with: {
				transcript: {
					columns: { id: true },
					with: {
						utterances: {
							columns: { speaker: true, start: true, end: true, transcript_value: true },
							orderBy: (utterances, { asc }) => [asc(utterances.start)]
						}
					}
				}
			}
		})
	]);
	const transcript_row = episode?.transcript;
	if (!show_row || !transcript_row) return null;
	return {
		title: show_row.title,
		slug: show_row.slug,
		release: {
			status: show_row.meta?.status ?? 'DRAFT',
			published_at: show_row.meta?.published_at ?? null
		},
		description: episode_summary({
			number: show_number,
			title: show_row.title,
			show_notes: show_row.show_notes,
			ai_description: show_row.aiShowNote?.description
		}),
		topics: (show_row.aiShowNote?.summary ?? []).map(({ time, text }) => ({ time, text })),
		people_on_show: people_on_show(
			show_row.hosts.flatMap(({ profile }) => profile.name ?? []),
			show_row.guests.map(({ guest }) => guest.name)
		),
		utterances: transcript_row.utterances
	};
}

export const GET: RequestHandler = async function GET({ params, url, setHeaders }) {
	const show_number = parse_show_number(params.show_number);
	if (show_number === null) error(404, 'This show does not exist.');

	// Fresh for 5 minutes, so fixes made in the admin show up soon
	const source = await edge_cached(
		`transcript-md-4-${show_number}`,
		{ fresh_seconds: 60 * 5, stale_seconds: 60 * 60 * 24 * 30 },
		() => load_transcript_source(show_number)
	);
	if (!source || !is_released(source.release)) {
		error(404, 'No transcript for this show.');
	}
	if (params.slug !== source.slug) {
		redirect(308, `/show/${show_number}/${source.slug}/transcript.md`);
	}

	const episode_url = `${url.origin}/show/${show_number}/${source.slug}`;
	const passages = remove_flagging_utterances(
		getSlimUtterances(source.utterances, show_number, true, source.people_on_show)
	).map((utterance) => ({
		start: utterance.start,
		speaker: utterance.speakerName || GUEST,
		text: utterance.transcript
	}));

	setHeaders({
		'cache-control': 'max-age=0, s-maxage=3600',
		'content-type': 'text/markdown; charset=utf-8',
		// The page is the one to show in search results; this is the same words for agents
		link: `<${episode_url}/transcript>; rel="canonical"`
	});
	return new Response(
		transcript_markdown({
			show_number,
			title: source.title,
			transcript_url: `${episode_url}/transcript`,
			episode_url,
			terms_url: `${url.origin}/pages/terms-of-service#quoting-syntax`,
			published: new Date(source.release.published_at ?? ''),
			description: source.description,
			topics: source.topics,
			passages
		})
	);
};
