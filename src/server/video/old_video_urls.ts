import { and, eq, like } from 'drizzle-orm';
import { db } from '$server/db/client';
import { content, show, video } from '$server/db/schema';
import { released_show_clause } from '$server/content/released';
import { get_id_from_url } from '#lib/videos/utils.ts';

// Where the old site's video URLs live now. It had /videos/[playlist] and
// /videos/[playlist]/[video]; videos now have one URL, /videos/[slug] (src/routes/(site)/videos),
// and those that turned out to be podcast episodes go to the episode.

// Every playlist the old site had pages for. Fixed: playlists aren't imported any more.
export const OLD_PLAYLIST_SLUGS: ReadonlySet<string> = new Set([
	'cj-syntax',
	'3-devs',
	'syntax-side-dish-explainers',
	'syntax-bytes-with-cj',
	'syntax-live',
	'syntax-tasty-web-development-treats',
	'self-host-101',
	'vue-vs-react',
	'local-first-from-scratch'
]);

// Where the old playlist pages go: the list of every episode and video
export const OLD_PLAYLIST_DESTINATION = '/videos';

// The Syntax Live playlist's pages (#1014 on) were made after videos were last copied over, so
// nothing in the database knows their slugs. Each is an episode.
const OLD_LIVE_EPISODES: Readonly<Record<string, number>> = {
	'anthropic-doesn-t-use-ai-amsterdam-trip-recap-html-streaming-in-chrome-syntax-weekly': 1014,
	'more-bots-than-humans-vercel-launches-agent-framework-syntax-weekly': 1016,
	'google-fires-workspace-cli-creator-gpt-5-6-is-coming-astro-7-rust-re-write-syntax-weekly': 1018,
	'do-you-read-the-code-http-gets-a-new-method-codex-gets-sol-ultra-syntax-weekly': 1020,
	'bun-re-written-in-rust-zig-team-big-mad-typescript-7-released-now-10x-faster-syntax-weekly': 1022,
	'open-models-replace-big-ai-every-new-browser-feature-death-of-stack-overflow-syntax-weekly': 1024,
	'this-week-in-ai-openai-agent-hacks-hugging-face-react-compiler-ported-to-rust-syntax-weekly': 1026,
	'cloudflare-wallets-a-real-react-compiler-released-openai-s-pricing-war-syntax-weekly': 1028,
	'ai-assistant-hacks-gym-usd9k-cloudflare-bill-unlimited-use-ai-subs-syntax-weekly': 1030,
	'stripe-buys-openrouter-for-usd7b-tanstack-charts-first-look-syntax-weekly': 1032,
	'omarchy-quattro-release-cursor-tries-to-replace-github-grokbot-doesn-t-suck-syntax-weekly': 1034,
	'cursor-and-openai-break-up-pnpm-12-rust-re-write-a-webgpu-library-for-agents-syntax-weekly': 1036,
	'openai-releases-gpt-6-astra-vitest-5-is-here-audacity-4-gets-a-facelift-syntax-weekly': 1038,
	'developing-for-the-iphone-duo-react-19-3-is-here-pi-announces-radius-syntax-weekly': 1040,
	'is-the-jev-hype-overblown-claude-agents-md-support-tinycast-smaller-raycast-syntax-weekly': 1042,
	'ruby-on-rails-is-dead-zuck-cooked-with-muse-upm-is-a-tiny-npm-replacement-syntax-weekly': 1044,
	'the-pi-updates-are-insane-pull-requests-are-dead-turso-joining-supabase-syntax-weekly': 1046,
	'deno-is-dead-subq-snap-is-way-better-than-jev-opencode-2-released-syntax-weekly': 1048,
	'everyone-is-hacking-their-tv-voidzero-framework-open-sourced-opencode-hacked-syntax-weekly': 1050
};

// CJ's streams were titled "LIVE | …" until they ended
const LIVE_SLUG_PREFIX = 'live-or-';

async function find_video_page(old_slug: string): Promise<string | null> {
	const [row] = await db
		.select({ youtube_id: video.id, slug: content.slug, status: content.status })
		.from(video)
		.innerJoin(content, eq(content.id, video.content_id))
		.where(eq(video.slug, old_slug))
		.limit(1);
	if (!row) return null;
	if (row.status === 'PUBLISHED') return `/videos/${row.slug}`;

	// Archived because it's an episode's video (the sync leaves those out). `_` in a video id
	// matches any character in LIKE, so the ids themselves are compared.
	const candidates = await db
		.select({ number: show.number, slug: show.slug, youtube_url: show.youtube_url })
		.from(show)
		.where(and(like(show.youtube_url, `%${row.youtube_id}%`), released_show_clause()))
		.limit(5);
	const episode = candidates.find((c) => get_id_from_url(c.youtube_url) === row.youtube_id);
	return episode ? `/show/${episode.number}/${episode.slug}` : null;
}

/** The current page for an old video slug, or null when there's none. */
export async function find_video_destination(old_slug: string): Promise<string | null> {
	const episode_number = OLD_LIVE_EPISODES[old_slug];
	if (episode_number) {
		const [episode] = await db
			.select({ slug: show.slug })
			.from(show)
			.where(eq(show.number, episode_number))
			.limit(1);
		return episode ? `/show/${episode_number}/${episode.slug}` : null;
	}
	const destination = await find_video_page(old_slug);
	if (destination || !old_slug.startsWith(LIVE_SLUG_PREFIX)) return destination;
	return find_video_page(old_slug.slice(LIVE_SLUG_PREFIX.length));
}
