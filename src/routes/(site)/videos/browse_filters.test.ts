import { describe, expect, it } from 'vitest';
import {
	browse_href,
	browse_indexing,
	get_option_label,
	read_browse_filters,
	TYPE_OPTIONS
} from './browse_filters';

const params = (query: string) => new URLSearchParams(query);

describe('browse_href', () => {
	const search = '?fresh=abc&page=3&perPage=49&topic=css&utm_source=test&order=asc&type=video';

	it('keeps only the active filters in a fixed order when paging', () => {
		expect(browse_href(search, 'page', 2)).toBe(
			'/videos?type=video&topic=css&order=asc&perPage=49&page=2'
		);
		expect(browse_href('?topic=css&type=video', 'page', 1)).toBe('/videos?type=video&topic=css');
	});

	it('starts each changed filter at page one and drops defaults', () => {
		expect(browse_href(search, 'type', '')).toBe('/videos?topic=css&order=asc&perPage=49');
		expect(browse_href(search, 'topic', 'js')).toBe(
			'/videos?type=video&topic=js&order=asc&perPage=49'
		);
		expect(browse_href(search, 'order', '')).toBe('/videos?type=video&topic=css&perPage=49');
		expect(browse_href(search, 'perPage', '29')).toBe('/videos?type=video&topic=css&order=asc');
	});

	it('collapses duplicate, unknown and invalid values to the rendered view', () => {
		expect(browse_href('?type=all&type=live&topic=Bad!&perPage=29&fresh=abc', 'page', 1)).toBe(
			'/videos'
		);
		expect(browse_href('?fresh=abc', 'page', 2)).toBe('/videos?page=2');
	});
});

describe('read_browse_filters', () => {
	it('shows everything, newest first, on a plain visit', () => {
		expect(read_browse_filters(params(''))).toEqual({
			type: 'all',
			topic: null,
			order: 'desc',
			page: 1,
			per_page: 29
		});
	});

	it('reads every filter from the URL', () => {
		expect(read_browse_filters(params('type=video&topic=css&order=asc&page=3&perPage=49'))).toEqual(
			{ type: 'video', topic: 'css', order: 'asc', page: 3, per_page: 49 }
		);
	});

	it('reads the live episodes filter', () => {
		expect(read_browse_filters(params('type=live')).type).toBe('live');
	});

	it('falls back to the default for values it does not know', () => {
		expect(
			read_browse_filters(params('type=shorts&topic=Not%20A%20Slug&order=up&page=-2&perPage=0'))
		).toEqual({ type: 'all', topic: null, order: 'desc', page: 1, per_page: 29 });
	});

	it('caps the page size', () => {
		expect(read_browse_filters(params('perPage=5000')).per_page).toBe(100);
	});
});

describe('browse_indexing', () => {
	it.each([
		['', '/videos'],
		['page=4', '/videos?page=4'],
		['type=podcast', '/videos?type=podcast'],
		['type=live&page=2', '/videos?type=live&page=2'],
		['page=1&type=all&order=desc&perPage=29', '/videos'],
		['utm_source=news&page=2&fresh=abc&type=video', '/videos?type=video&page=2']
	])('gives %s a clean canonical when there are results', (search, path) => {
		expect(browse_indexing(read_browse_filters(params(search)), 110)).toEqual({
			path,
			noindex: false
		});
	});

	it.each([
		'topic=css',
		'topic=css&page=2',
		'type=video&topic=css',
		'type=video&order=asc',
		'topic=css&perPage=49',
		'perPage=10&page=2'
	])('keeps topic and display variant %s out of search', (search) => {
		expect(browse_indexing(read_browse_filters(params(search)), 110).noindex).toBe(true);
	});

	it('keeps empty combinations out of search', () => {
		expect(browse_indexing(read_browse_filters(params('type=live')), 0).noindex).toBe(true);
	});
});

describe('get_option_label', () => {
	it("names the chosen option, or the default when there's none", () => {
		expect(get_option_label(TYPE_OPTIONS, 'video')).toBe('Videos');
		expect(get_option_label(TYPE_OPTIONS, '')).toBe('Everything');
		expect(get_option_label(TYPE_OPTIONS, 'nope')).toBe('Everything');
	});
});
