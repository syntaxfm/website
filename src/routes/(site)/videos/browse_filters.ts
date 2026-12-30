import type { ResolvedPathname } from '$app/types';

// /videos filters, read from the URL. Anything unknown falls back to the default view.

// live: the Monday episodes cut from the live stream, also counted as podcast episodes
export const BROWSE_TYPES = ['all', 'podcast', 'live', 'video'] as const;
export type BrowseType = (typeof BROWSE_TYPES)[number];

export const PER_PAGE_OPTIONS = [29, 49, 69] as const;
const DEFAULT_PER_PAGE = PER_PAGE_OPTIONS[0];
const MAX_PER_PAGE = 100;

// Page URL params, read only (SvelteKit hands out a read-only copy)
type ReadableParams = Pick<URLSearchParams, 'get'>;

// Tag slugs: lower case words joined by dashes
export const TOPIC_PATTERN = /^[a-z0-9-]{1,80}$/;

export type BrowseFilters = {
	type: BrowseType;
	topic: string | null;
	order: 'asc' | 'desc';
	page: number;
	per_page: number;
};

function is_browse_type(value: string | null): value is BrowseType {
	return BROWSE_TYPES.some((type) => type === value);
}

function read_positive_int(value: string | null) {
	const number = Number.parseInt(value ?? '', 10);
	return Number.isFinite(number) && number >= 1 ? number : null;
}

export function read_browse_filters(params: ReadableParams): BrowseFilters {
	const type = params.get('type');
	const topic = params.get('topic');
	return {
		type: is_browse_type(type) ? type : 'all',
		topic: topic && TOPIC_PATTERN.test(topic) ? topic : null,
		order: params.get('order') === 'asc' ? 'asc' : 'desc',
		page: read_positive_int(params.get('page')) ?? 1,
		per_page: Math.min(MAX_PER_PAGE, read_positive_int(params.get('perPage')) ?? DEFAULT_PER_PAGE)
	};
}

// The same URL for a listing's canonical and the links that lead to it.
function browse_path({ type, topic, order, per_page, page }: BrowseFilters): ResolvedPathname {
	const query = new URLSearchParams();
	if (type !== 'all') query.set('type', type);
	if (topic) query.set('topic', topic);
	if (order === 'asc') query.set('order', order);
	if (per_page !== DEFAULT_PER_PAGE) query.set('perPage', String(per_page));
	if (page > 1) query.set('page', String(page));
	return (query.size ? `/videos?${query}` : '/videos') as ResolvedPathname;
}

// /videos and its type views (podcast, live, video) are their own indexable archives.
// Topic hubs live at /tags/[slug] (with Key Moments, JSON-LD and sitemap entries), so
// topic-filtered /videos views stay out of search instead of competing with /tags.
// Empty results, alternate sort and custom page sizes also stay out of search.
export function browse_indexing(filters: BrowseFilters, total: number) {
	return {
		path: browse_path(filters),
		noindex:
			total === 0 ||
			filters.topic !== null ||
			filters.order !== 'desc' ||
			filters.per_page !== DEFAULT_PER_PAGE
	};
}

// Build every link from the parsed filters. Copying the whole query into the HTML gives crawlers
// another copy of the list for every deploy retry (?fresh=...), tracking code and parameter order.
export function browse_href(
	search: string,
	key: 'type' | 'topic' | 'order' | 'perPage' | 'page',
	value: string | number
): ResolvedPathname {
	const params = new URLSearchParams(search);
	params.set(key, String(value));
	// A different filter can have fewer pages, so start it on the first page.
	if (key !== 'page') params.delete('page');
	return browse_path(read_browse_filters(params));
}

type FilterOption = { value: string; label: string };

// The menus' options. An empty value is the default, and leaves its param out of the URL.
export const TYPE_OPTIONS: FilterOption[] = [
	{ value: '', label: 'Everything' },
	{ value: 'podcast', label: 'Episodes' },
	{ value: 'live', label: 'Live' },
	{ value: 'video', label: 'Videos' }
];
export const ORDER_OPTIONS: FilterOption[] = [
	{ value: '', label: 'Newest' },
	{ value: 'asc', label: 'Oldest' }
];

// What a menu's button says: the chosen option, or the first (default) one
export function get_option_label(options: FilterOption[], value: string) {
	return options.find((option) => option.value === value)?.label ?? options[0].label;
}
