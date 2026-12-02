import { PLAUSIBLE_API_KEY } from '$app/env/private';
import { MISSING_PAGE_EVENT, MISSING_PAGE_FROM_PROP } from '#lib/utils/plausible.ts';
import { assert_admin_actor, type Actor } from '$server/auth/authorization';
import { query_plausible, type PlausibleQuery, type PlausibleResult } from './plausible';
import { SEO_TARGET_DOMAIN } from './seo_config';

// Who actually came from search and AI assistants, from Plausible: the outcome the SEO snapshots'
// rankings are meant to bring. Read live on each load; the admin page and the MCP endpoint call it.

// Plausible's channel names
const SEARCH_CHANNEL = 'Organic Search';
const AI_CHANNEL = 'AI Assistants';
// Whole weeks (Monday to Sunday) in the trend, and how many of the latest the lists cover
const TREND_WEEKS = 12;
const RECENT_WEEKS = 4;
const LIST_LIMIT = 10;
const MISSING_PAGE_LIMIT = 20;
// (page, from) pairs read for the 404 list; enough for its top pages
const MISSING_PAIR_LIMIT = 200;
const FROM_PER_PAGE = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

export type PageVisits = { page: string; visits: number };
export type SourceVisits = { source: string; visits: number };
export type MissingPage = { page: string; hits: number; from: string[] };

export type SiteVisits = {
	is_online: boolean;
	// Monday of each whole week, oldest first; the visit series line up with it
	weeks: string[];
	search_visits: number[] | null;
	ai_visits: number[] | null;
	// The latest whole weeks, which the lists cover: how many, and [first day, last day]
	recent_weeks: number;
	recent_range: [string, string];
	ai_sources: SourceVisits[] | null;
	search_pages: PageVisits[] | null;
	ai_pages: PageVisits[] | null;
	missing_pages: MissingPage[] | null;
	// One per list that couldn't be read; its value above is null
	errors: { list: string; message: string }[];
};

const iso_day = (date: Date) => date.toISOString().slice(0, 10);

// The last `count` whole weeks before `today`, Monday to Sunday (Plausible's weeks), in UTC
export function whole_weeks(today: Date, count: number): [string, string] {
	const days_since_sunday = today.getUTCDay() === 0 ? 7 : today.getUTCDay();
	const last_sunday = new Date(today.getTime() - days_since_sunday * DAY_MS);
	const first_monday = new Date(last_sunday.getTime() - (count * 7 - 1) * DAY_MS);
	return [iso_day(first_monday), iso_day(last_sunday)];
}

// One series per channel, lined up with the weeks; a week with no visits has no row, so it's 0
export function weekly_series(
	result: PlausibleResult,
	channels: readonly string[]
): { weeks: string[]; series: Map<string, number[]> } {
	const weeks =
		result.time_labels.length > 0
			? result.time_labels
			: [...new Set(result.rows.map((row) => row.dimensions[0]))].sort();
	const index = new Map(weeks.map((week, position) => [week, position]));
	const series = new Map(channels.map((channel) => [channel, weeks.map(() => 0)]));
	for (const row of result.rows) {
		const [week, channel] = row.dimensions;
		const position = index.get(week);
		const values = series.get(channel);
		if (position !== undefined && values) values[position] = row.metrics[0] ?? 0;
	}
	return { weeks, series };
}

// 404 hits by page, most first, each with where its visitors came from most often
export function group_missing_pages(result: PlausibleResult): MissingPage[] {
	const pages = new Map<string, { hits: number; from: Map<string, number> }>();
	for (const row of result.rows) {
		const [page, from] = row.dimensions;
		const hits = row.metrics[0] ?? 0;
		const entry = pages.get(page) ?? { hits: 0, from: new Map<string, number>() };
		entry.hits += hits;
		// Plausible's "(none)": the event had no from, such as one sent before it was added
		if (from && from !== '(none)') entry.from.set(from, (entry.from.get(from) ?? 0) + hits);
		pages.set(page, entry);
	}
	return [...pages]
		.map(([page, entry]) => ({
			page,
			hits: entry.hits,
			from: [...entry.from]
				.sort((a, b) => b[1] - a[1])
				.slice(0, FROM_PER_PAGE)
				.map(([from]) => from)
		}))
		.sort((a, b) => b.hits - a.hits)
		.slice(0, MISSING_PAGE_LIMIT);
}

const page_rows = (result: PlausibleResult): PageVisits[] =>
	result.rows.map((row) => ({ page: row.dimensions[0], visits: row.metrics[0] ?? 0 }));

const source_rows = (result: PlausibleResult): SourceVisits[] =>
	result.rows.map((row) => ({ source: row.dimensions[0], visits: row.metrics[0] ?? 0 }));

export async function get_site_visits(
	actor: Actor,
	today = new Date(),
	fetch_fn: typeof fetch = fetch
): Promise<SiteVisits> {
	assert_admin_actor(actor);

	const trend_range = whole_weeks(today, TREND_WEEKS);
	const recent_range = whole_weeks(today, RECENT_WEEKS);
	const offline: SiteVisits = {
		is_online: false,
		weeks: [],
		search_visits: null,
		ai_visits: null,
		recent_weeks: RECENT_WEEKS,
		recent_range,
		ai_sources: null,
		search_pages: null,
		ai_pages: null,
		missing_pages: null,
		errors: []
	};
	if (!PLAUSIBLE_API_KEY) return offline;
	const api_key = PLAUSIBLE_API_KEY;

	const errors: SiteVisits['errors'] = [];
	// Each list is read on its own, so one failure (say, no 404 goal yet) leaves the rest
	async function read<T>(
		list: string,
		query: PlausibleQuery,
		shape: (result: PlausibleResult) => T
	): Promise<T | null> {
		try {
			return shape(await query_plausible(SEO_TARGET_DOMAIN, query, api_key, fetch_fn));
		} catch (query_error) {
			console.error(`Plausible: unable to read ${list}`, query_error);
			errors.push({
				list,
				message: query_error instanceof Error ? query_error.message : String(query_error)
			});
			return null;
		}
	}

	const landing_pages = (channel: string): PlausibleQuery => ({
		metrics: ['visits'],
		date_range: recent_range,
		dimensions: ['visit:entry_page'],
		filters: [['is', 'visit:channel', [channel]]],
		limit: LIST_LIMIT
	});

	const [weekly, ai_sources, search_pages, ai_pages, missing_pages] = await Promise.all([
		read(
			'weekly visits',
			{
				// Visits, not visitors: visits add up across weeks
				metrics: ['visits'],
				date_range: trend_range,
				dimensions: ['time:week', 'visit:channel'],
				filters: [['is', 'visit:channel', [SEARCH_CHANNEL, AI_CHANNEL]]],
				include_time_labels: true
			},
			(result) => weekly_series(result, [SEARCH_CHANNEL, AI_CHANNEL])
		),
		read(
			'AI assistants',
			{
				metrics: ['visits'],
				date_range: recent_range,
				dimensions: ['visit:source'],
				filters: [['is', 'visit:channel', [AI_CHANNEL]]],
				limit: LIST_LIMIT
			},
			source_rows
		),
		read('pages from search', landing_pages(SEARCH_CHANNEL), page_rows),
		read('pages from AI', landing_pages(AI_CHANNEL), page_rows),
		read(
			'broken links',
			{
				metrics: ['events'],
				date_range: recent_range,
				dimensions: ['event:page', `event:props:${MISSING_PAGE_FROM_PROP}`],
				filters: [['is', 'event:goal', [MISSING_PAGE_EVENT]]],
				limit: MISSING_PAIR_LIMIT
			},
			group_missing_pages
		)
	]);

	return {
		...offline,
		is_online: true,
		weeks: weekly?.weeks ?? [],
		search_visits: weekly?.series.get(SEARCH_CHANNEL) ?? null,
		ai_visits: weekly?.series.get(AI_CHANNEL) ?? null,
		ai_sources,
		search_pages,
		ai_pages,
		missing_pages,
		errors
	};
}
