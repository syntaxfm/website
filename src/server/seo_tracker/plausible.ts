import { as_array, as_number, as_string, read_path } from '#lib/utils/narrow.ts';

// Plausible's Stats API (v2), for the visits on /admin/seo. It needs Plausible's Business plan and
// a Stats API key (Plausible → account settings → API Keys). 600 requests an hour.
// Docs: https://plausible.io/docs/stats-api

const STATS_QUERY_URL = 'https://plausible.io/api/v2/query';
// The admin page waits for these, so a slow Plausible mustn't hold it up for long
const QUERY_TIMEOUT_MS = 8000;

export type PlausibleFilter = [operator: string, dimension: string, clauses: string[]];

export type PlausibleQuery = {
	metrics: string[];
	// [first day, last day], inclusive, in the site's reporting time zone
	date_range: [string, string];
	dimensions?: string[];
	filters?: PlausibleFilter[];
	limit?: number;
	include_time_labels?: boolean;
};

export type PlausibleRow = {
	dimensions: string[];
	metrics: number[];
};

export type PlausibleResult = {
	rows: PlausibleRow[];
	// Every time bucket in the range, when asked for; empty buckets have no row
	time_labels: string[];
};

export function read_plausible_result(body: unknown): PlausibleResult {
	const rows = as_array(read_path(body, ['results'])).map((row) => ({
		dimensions: as_array(read_path(row, ['dimensions'])).map((value) => as_string(value) ?? ''),
		metrics: as_array(read_path(row, ['metrics'])).map((value) => as_number(value) ?? 0)
	}));
	const time_labels = as_array(read_path(body, ['meta', 'time_labels'])).flatMap(
		(label) => as_string(label) ?? []
	);
	return { rows, time_labels };
}

export async function query_plausible(
	site_id: string,
	query: PlausibleQuery,
	api_key: string,
	fetch_fn: typeof fetch = fetch
): Promise<PlausibleResult> {
	const response = await fetch_fn(STATS_QUERY_URL, {
		method: 'POST',
		headers: { Authorization: `Bearer ${api_key}`, 'Content-Type': 'application/json' },
		body: JSON.stringify({
			site_id,
			metrics: query.metrics,
			date_range: query.date_range,
			dimensions: query.dimensions ?? [],
			filters: query.filters ?? [],
			...(query.limit ? { pagination: { limit: query.limit } } : {}),
			...(query.include_time_labels ? { include: { time_labels: true } } : {})
		}),
		signal: AbortSignal.timeout(QUERY_TIMEOUT_MS)
	});
	const body: unknown = await response.json().catch(() => null);
	if (!response.ok) {
		// Plausible explains a bad query in body.error, e.g. a goal the site doesn't have
		const message = as_string(read_path(body, ['error'])) ?? response.statusText;
		throw new Error(`Plausible ${response.status}: ${message}`);
	}
	return read_plausible_result(body);
}
