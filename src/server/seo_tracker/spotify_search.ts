import * as Sentry from '@sentry/sveltekit';
import { batch_scrape_markdown, type ScrapedPage } from './firecrawl';
import { SYNTAX_SPOTIFY_SHOW_ID } from './seo_config';
import { SEARCH_RESULT_DETAIL_LENGTH, TOP_LIST_LENGTH } from './seo_parse';
import type {
	SeoCallError,
	SpotifyEpisodeResult,
	SpotifySearchCheck,
	SpotifyShowResult
} from './seo_report';

// Where Syntax shows up when someone searches Spotify for a tracked search, from Spotify's search
// page as a logged-out listener sees it, read through Firecrawl.

const CAPABILITY = 'firecrawl open.spotify.com/search';
const DESCRIPTION_SNIPPET_LENGTH = 200;
// Slow or dropped pages get one smaller retry batch with extra time for Spotify's SPA to hydrate
const RETRY_RENDER_WAIT_MS = 10_000;

// Lines of Firecrawl's markdown for the search page. Text in links keeps markdown escapes ("\#501").
const LINK_TEXT = String.raw`((?:\\.|[^\]\\])+)`;
const SECTION_HEADING =
	/^## \[[^\]]*\]\(https:\/\/open\.spotify\.com\/search\/[^/)]+\/(podcasts|episodes)\)$/;
const SHOW_LINK = new RegExp(
	String.raw`^\[${LINK_TEXT}\]\(https://open\.spotify\.com/show/(\w+)\)$`
);
const EPISODE_HEADING = new RegExp(
	String.raw`^### \[${LINK_TEXT}\]\(https://open\.spotify\.com/episode/(\w+)\)$`
);
const EPISODE_END = '* * *';
const PUBLISHED =
	/^((Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}(, \d{4})?|(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day|Today|Yesterday|\d+ (min|hr|hour|day)s? ago)$/;
const LENGTH = /^\d+ (hr|min|sec)( \d+ (min|sec))*$/;

/** Spotify's search page for podcasts and episodes. */
export function spotify_search_url(search: string): string {
	return `https://open.spotify.com/search/${encodeURIComponent(search)}/podcastAndEpisodes`;
}

function unescape_markdown(text: string): string {
	return text.replace(/\\([\\`*_{}[\]()#+\-.!|<>~])/g, '$1').trim();
}

function show_url(show_id: string): string {
	return `https://open.spotify.com/show/${show_id}`;
}

/** The non-empty lines under the page's Podcasts & Shows and Episodes headings. */
function read_sections(markdown: string): { shows: string[]; episodes: string[] } {
	const sections = { shows: [] as string[], episodes: [] as string[] };
	let current: string[] | null = null;
	for (const raw_line of markdown.split('\n')) {
		const line = raw_line.trim();
		if (line === '') continue;
		const heading = line.match(SECTION_HEADING);
		if (heading) {
			current = heading[1] === 'podcasts' ? sections.shows : sections.episodes;
		} else if (line.startsWith('## ')) {
			current = null;
		} else {
			current?.push(line);
		}
	}
	return sections;
}

// Each show is its linked name, then its publisher
function read_shows(lines: readonly string[]): SpotifyShowResult[] {
	return lines
		.flatMap((line, index) => {
			const link = line.match(SHOW_LINK);
			if (!link) return [];
			const next = lines[index + 1];
			const has_publisher = next !== undefined && !next.startsWith('[') && !next.startsWith('![');
			return [
				{
					name: unescape_markdown(link[1]),
					show_id: link[2],
					publisher: has_publisher ? unescape_markdown(next) : null
				}
			];
		})
		.map((show, index) => ({
			position: index + 1,
			name: show.name,
			url: show_url(show.show_id),
			publisher: show.publisher,
			is_syntax: show.show_id === SYNTAX_SPOTIFY_SHOW_ID
		}));
}

// Each episode is its linked title, its show, a description, when it came out and how long it
// is, then a divider
function read_episodes(lines: readonly string[]): SpotifyEpisodeResult[] {
	return lines
		.flatMap((line, index) => {
			const heading = line.match(EPISODE_HEADING);
			if (!heading) return [];
			const end = lines.indexOf(EPISODE_END, index + 1);
			const body = lines.slice(index + 1, end === -1 ? undefined : end);
			const show = body[0]?.match(SHOW_LINK) ?? null;
			const details = show ? body.slice(1) : body;
			const published_text = details.find((detail) => PUBLISHED.test(detail)) ?? null;
			const length_text = details.find((detail) => LENGTH.test(detail)) ?? null;
			const description = details
				.filter((detail) => detail !== published_text && detail !== length_text)
				.join(' ');
			return [
				{
					title: unescape_markdown(heading[1]),
					url: `https://open.spotify.com/episode/${heading[2]}`,
					show_name: show ? unescape_markdown(show[1]) : null,
					show_url: show ? show_url(show[2]) : null,
					published_text,
					length_text,
					description_snippet: description
						? unescape_markdown(description).slice(0, DESCRIPTION_SNIPPET_LENGTH)
						: null,
					is_syntax: show?.[2] === SYNTAX_SPOTIFY_SHOW_ID
				}
			];
		})
		.map((episode, index) => ({ position: index + 1, ...episode }));
}

/** Syntax's place in one Spotify search page, from Firecrawl's markdown of it. */
export function parse_spotify_search(search: string, markdown: string): SpotifySearchCheck {
	const sections = read_sections(markdown);
	const shows = read_shows(sections.shows);
	const episodes = read_episodes(sections.episodes);
	if (shows.length === 0 && episodes.length === 0) {
		const is_search_shell =
			markdown.includes('open.spotify.com/search/') && markdown.includes('/podcastAndEpisodes');
		throw new Error(
			is_search_shell
				? `Spotify's search page loaded without results (${markdown.length} chars; slow render or throttled)`
				: `Spotify's search page had no shows or episodes (${markdown.length} chars), so its layout may have changed`
		);
	}
	const syntax_show = shows.find((show) => show.is_syntax);
	const syntax_episode = episodes.find((episode) => episode.is_syntax);
	return {
		search,
		syntax_show_position: syntax_show?.position ?? null,
		syntax_episode_position: syntax_episode?.position ?? null,
		syntax_episode_title: syntax_episode?.title ?? null,
		syntax_episode_url: syntax_episode?.url ?? null,
		top_shows: shows.slice(0, TOP_LIST_LENGTH).map((show) => show.name),
		show_results: shows,
		top_results: episodes.slice(0, SEARCH_RESULT_DETAIL_LENGTH)
	};
}

function call_error(search: string, code: string, failure: unknown): SeoCallError {
	return {
		capability: CAPABILITY,
		subject: search,
		code,
		message: failure instanceof Error ? failure.message : String(failure)
	};
}

type SearchFailure = { code: 'scrape_failed' | 'unreadable_response'; error: unknown };

function read_batch_results(
	searches: readonly string[],
	pages: ReadonlyMap<string, ScrapedPage>
): { checks: Map<string, SpotifySearchCheck>; failures: Map<string, SearchFailure> } {
	const checks = new Map<string, SpotifySearchCheck>();
	const failures = new Map<string, SearchFailure>();
	for (const search of searches) {
		const page = pages.get(spotify_search_url(search));
		try {
			if (!page?.ok) throw new Error(page?.error ?? 'Firecrawl returned no page');
			checks.set(search, parse_spotify_search(search, page.markdown));
		} catch (error) {
			failures.set(search, {
				code: page?.ok ? 'unreadable_response' : 'scrape_failed',
				error
			});
		}
	}
	return { checks, failures };
}

/**
 * Every search's Spotify check, in order, from one Firecrawl batch (with one smaller retry batch
 * for any page that dropped or rendered empty). A failure is listed in errors and sent to Sentry,
 * never thrown, so it doesn't lose the rest of the snapshot.
 */
export async function check_spotify_searches(
	searches: readonly string[],
	api_key: string,
	fetch_fn: typeof fetch = fetch
): Promise<{ checks: SpotifySearchCheck[]; errors: SeoCallError[]; credits_cost: number }> {
	let batch: Awaited<ReturnType<typeof batch_scrape_markdown>>;
	try {
		batch = await batch_scrape_markdown(searches.map(spotify_search_url), api_key, fetch_fn);
	} catch (batch_error) {
		console.error('Spotify searches failed', batch_error);
		Sentry.captureException(batch_error);
		return {
			checks: [],
			errors: searches.map((search) => call_error(search, 'scrape_failed', batch_error)),
			credits_cost: 0
		};
	}

	let credits_cost = batch.credits_cost;
	const { checks: checks_by_search, failures } = read_batch_results(searches, batch.pages);

	const retry_searches = searches.filter((search) => failures.has(search));
	if (retry_searches.length > 0) {
		try {
			const retry_batch = await batch_scrape_markdown(
				retry_searches.map(spotify_search_url),
				api_key,
				fetch_fn,
				RETRY_RENDER_WAIT_MS
			);
			credits_cost += retry_batch.credits_cost;
			const retried = read_batch_results(retry_searches, retry_batch.pages);
			for (const [search, check] of retried.checks) {
				checks_by_search.set(search, check);
				failures.delete(search);
			}
			for (const [search, failure] of retried.failures) {
				failures.set(search, failure);
			}
		} catch (retry_error) {
			console.error('Spotify retry batch failed', retry_error);
			Sentry.captureException(retry_error);
		}
	}

	const checks: SpotifySearchCheck[] = [];
	const errors: SeoCallError[] = [];
	for (const search of searches) {
		const check = checks_by_search.get(search);
		if (check) {
			checks.push(check);
			continue;
		}
		const failure = failures.get(search);
		if (failure) {
			console.error(`Spotify search "${search}" failed`, failure.error);
			Sentry.captureException(failure.error);
			errors.push(call_error(search, failure.code, failure.error));
		}
	}
	return { checks, errors, credits_cost };
}
