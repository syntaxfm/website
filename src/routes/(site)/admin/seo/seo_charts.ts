import type {
	DomainOverview,
	GoogleSearchCheck,
	SearchDemand,
	SeoReport,
	SpotifySearchCheck,
	YoutubeSearchCheck
} from '$server/seo_tracker/seo_report';
import type { PageVisits, SourceVisits } from '$server/seo_tracker/site_visits';
import { split_page_path } from './seo_format';

// View models for the SEO dashboard's charts

export type SnapshotSummary = {
	taken_at: Date;
	overview: DomainOverview | null;
	referring_domains: number | null;
	// 0 to 1; null before snapshots had search volumes
	niche_visibility: number | null;
	google_searches: GoogleSearchCheck[];
	youtube_searches: YoutubeSearchCheck[];
	// Empty for snapshots before Spotify was tracked
	spotify_searches: SpotifySearchCheck[];
};

export type StatTile = {
	label: string;
	value: number | null;
	format: 'count' | 'percent';
	// Against the snapshot before; null with only one snapshot
	change: number | null;
	// Oldest first, one value per snapshot that had it
	trend: number[];
};

const TILE_METRICS: {
	label: string;
	format: StatTile['format'];
	read: (summary: SnapshotSummary) => number | null;
}[] = [
	{ label: 'Niche visibility', format: 'percent', read: (summary) => summary.niche_visibility },
	{
		label: 'Google keywords',
		format: 'count',
		read: (summary) => summary.overview?.keyword_count ?? null
	},
	{
		label: 'Visits a month (estimate)',
		format: 'count',
		read: (summary) => summary.overview?.estimated_traffic ?? null
	},
	{
		label: 'On page 1',
		format: 'count',
		read: ({ overview }) =>
			overview ? overview.bands.pos_1 + overview.bands.pos_2_3 + overview.bands.pos_4_10 : null
	},
	{
		label: 'In the top 3',
		format: 'count',
		read: ({ overview }) => (overview ? overview.bands.pos_1 + overview.bands.pos_2_3 : null)
	},
	{ label: 'Sites linking here', format: 'count', read: (summary) => summary.referring_domains }
];

export function build_stat_tiles(newest_first: readonly SnapshotSummary[]): StatTile[] {
	const oldest_first = [...newest_first].reverse();
	return TILE_METRICS.map(({ label, format, read }) => {
		const values = oldest_first.map(read);
		const latest = values.at(-1) ?? null;
		const previous = values.length > 1 ? (values.at(-2) ?? null) : null;
		return {
			label,
			format,
			value: latest,
			change: latest !== null && previous !== null ? latest - previous : null,
			trend: values.filter((value): value is number => value !== null)
		};
	});
}

// Visits over the latest weeks, against the same number of weeks just before; the trend is weekly
export function build_visit_tiles(
	tiles: readonly { label: string; weekly: readonly number[] | null }[],
	recent_weeks: number
): StatTile[] {
	const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
	return tiles.map(({ label, weekly }) => {
		if (!weekly) return { label, value: null, format: 'count', change: null, trend: [] };
		const recent = sum(weekly.slice(-recent_weeks));
		const before = weekly.slice(-recent_weeks * 2, -recent_weeks);
		return {
			label,
			value: recent,
			format: 'count',
			change: before.length === recent_weeks ? recent - sum(before) : null,
			trend: [...weekly]
		};
	});
}

// Smallest vertical range a sparkline scales to, as a share of the series' peak. Keeps a ~5%
// dip (like 2,414 → 2,286) from spanning top to bottom like a crash while real moves still fill it.
const MIN_SPARKLINE_SPAN_RATIO = 0.3;

// SVG polyline points for a sparkline filling width × height, with `inset` room for the end dot
export function sparkline_points(
	values: readonly number[],
	width: number,
	height: number,
	inset = 5
): { x: number; y: number }[] {
	if (values.length === 0) return [];
	const min = Math.min(...values);
	const max = Math.max(...values);
	const range = max - min;
	const peak = Math.max(Math.abs(min), Math.abs(max));
	const span = Math.max(range, peak * MIN_SPARKLINE_SPAN_RATIO);
	const low = (min + max - span) / 2;
	const step = values.length > 1 ? (width - inset * 2) / (values.length - 1) : 0;
	return values.map((value, index) => ({
		x: inset + index * step,
		// Higher values sit higher; a flat line sits in the middle
		y: range === 0 ? height / 2 : inset + (1 - (value - low) / span) * (height - inset * 2)
	}));
}

export type BarRow = {
	key: string;
	label: string;
	// Shown after the label even when the label is cut short, such as a path's /transcript
	label_end?: string;
	href?: string;
	value: number;
	value_text: string;
	detail?: string;
};

// How many keywords sit in each Google position range, best first
export function position_band_rows(overview: DomainOverview): BarRow[] {
	const bands = [
		{ label: '#1', count: overview.bands.pos_1 },
		{ label: '#2–3', count: overview.bands.pos_2_3 },
		{ label: '#4–10 (rest of page 1)', count: overview.bands.pos_4_10 },
		{ label: '#11–20 (page 2)', count: overview.bands.pos_11_20 },
		{ label: '#21–100', count: overview.bands.pos_21_100 }
	];
	return bands.map((band) => ({
		key: band.label,
		label: band.label,
		value: band.count,
		value_text: band.count.toLocaleString()
	}));
}

// How good a position is at a glance: the top 3, the rest of the first page, further down, or
// not found at all
export type RankTier = 'top' | 'page' | 'deep' | 'none';

export function rank_tier(position: number | null): RankTier {
	if (position === null) return 'none';
	if (position <= 3) return 'top';
	if (position <= 10) return 'page';
	return 'deep';
}

// Visits by source (ChatGPT, Perplexity…), most first, as Plausible gives them
export function source_visit_rows(sources: readonly SourceVisits[]): BarRow[] {
	return sources.map((source) => ({
		key: source.source,
		label: source.source,
		value: source.visits,
		value_text: source.visits.toLocaleString()
	}));
}

// Visits by landing page, most first: each links to its page and keeps its end in view
export function page_visit_rows(pages: readonly PageVisits[]): BarRow[] {
	return pages.map((page) => {
		const { start, end } = split_page_path(page.page);
		return {
			key: page.page,
			label: start,
			label_end: end || undefined,
			href: page.page,
			value: page.visits,
			value_text: page.visits.toLocaleString()
		};
	});
}

// YouTube search terms by views, with the watch hours each brought beside the bar
export function search_term_rows(
	terms: readonly { term: string; views: number; minutes_watched: number | null }[]
): BarRow[] {
	return terms.map((term) => ({
		key: term.term,
		label: term.term,
		value: term.views,
		value_text: term.views.toLocaleString(),
		detail: term.minutes_watched === null ? undefined : `${Math.round(term.minutes_watched / 60)} h`
	}));
}

// Where a position sits along a #1…#max track, as a percentage from the left. The scale is
// logarithmic, so #1–10 get as much room as #10–100: that's where moves matter.
export function position_percent(position: number, max: number): number {
	const clamped = Math.min(Math.max(position, 1), max);
	return (Math.log(clamped) / Math.log(max)) * 100;
}

export type TrackedPlacement = {
	position: number | null;
	url: string | null;
	title: string | null;
};

export type TrackedRow = {
	search: string;
	demand: SearchDemand | null;
	google: TrackedPlacement;
	youtube: TrackedPlacement;
	// Syntax's best episode in Spotify's search; null when Spotify wasn't checked
	spotify: TrackedPlacement | null;
	// Syntax's show among Spotify's top shows
	spotify_show_position: number | null;
	// Oldest first, one per snapshot that tracked the search (null: not found that time)
	google_history: (number | null)[];
	youtube_history: (number | null)[];
	spotify_history: (number | null)[];
};

function history_of(
	oldest_first: readonly SnapshotSummary[],
	search: string,
	read: (summary: SnapshotSummary) => readonly { search: string; syntax_position: number | null }[]
): (number | null)[] {
	return oldest_first.flatMap((summary) => {
		const check = read(summary).find((candidate) => candidate.search === search);
		return check ? [check.syntax_position] : [];
	});
}

// One row per search tracked in the latest snapshot, with its position history
export function build_tracked_rows(
	report: Pick<SeoReport, 'google_searches' | 'youtube_searches' | 'spotify_searches' | 'demand'>,
	newest_first: readonly SnapshotSummary[]
): TrackedRow[] {
	const oldest_first = [...newest_first].reverse();
	const youtube = new Map(report.youtube_searches.map((check) => [check.search, check]));
	const spotify = new Map((report.spotify_searches ?? []).map((check) => [check.search, check]));
	const demand = new Map((report.demand ?? []).map((entry) => [entry.search, entry]));
	return report.google_searches.map((check) => {
		const video = youtube.get(check.search);
		const podcast = spotify.get(check.search);
		return {
			search: check.search,
			demand: demand.get(check.search) ?? null,
			google: {
				position: check.syntax_position,
				url: check.syntax_url ?? null,
				title: check.syntax_title
			},
			youtube: {
				position: video?.syntax_position ?? null,
				url: video?.syntax_video_url ?? null,
				title: video?.syntax_video_title ?? null
			},
			spotify: podcast
				? {
						position: podcast.syntax_episode_position,
						url: podcast.syntax_episode_url,
						title: podcast.syntax_episode_title
					}
				: null,
			spotify_show_position: podcast?.syntax_show_position ?? null,
			google_history: history_of(oldest_first, check.search, (summary) => summary.google_searches),
			youtube_history: history_of(
				oldest_first,
				check.search,
				(summary) => summary.youtube_searches
			),
			// Lined up with google_history: null where a snapshot had no Spotify check
			spotify_history: oldest_first.flatMap((summary) =>
				summary.google_searches.some((candidate) => candidate.search === check.search)
					? [
							summary.spotify_searches.find((candidate) => candidate.search === check.search)
								?.syntax_episode_position ?? null
						]
					: []
			)
		};
	});
}

// Tracked rows under their topic, in the topic's order. Searches no topic lists (tracked in an
// older snapshot) go last, under "Other".
export function group_tracked_rows(
	rows: readonly TrackedRow[],
	groups: readonly { label: string; searches: readonly string[] }[]
): { label: string; rows: TrackedRow[] }[] {
	const by_search = new Map(rows.map((row) => [row.search, row]));
	const grouped = groups.map((group) => ({
		label: group.label,
		rows: group.searches.flatMap((search) => by_search.get(search) ?? [])
	}));
	const listed = new Set(groups.flatMap((group) => group.searches));
	const other = rows.filter((row) => !listed.has(row.search));
	return [...grouped, { label: 'Other', rows: other }].filter((group) => group.rows.length > 0);
}

// SVG point runs for a position history: #1 at the top on the same log scale as the track. A
// snapshot where Syntax wasn't found breaks the line.
export function position_history_runs(
	positions: readonly (number | null)[],
	max: number,
	width: number,
	height: number,
	inset = 4
): { x: number; y: number }[][] {
	const step = positions.length > 1 ? (width - inset * 2) / (positions.length - 1) : 0;
	const runs: { x: number; y: number }[][] = [];
	let run: { x: number; y: number }[] = [];
	positions.forEach((position, index) => {
		if (position === null) {
			if (run.length > 0) runs.push(run);
			run = [];
			return;
		}
		run.push({
			x: inset + index * step,
			y: inset + (position_percent(position, max) / 100) * (height - inset * 2)
		});
	});
	if (run.length > 0) runs.push(run);
	return runs;
}
