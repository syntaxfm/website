import { beforeEach, describe, expect, it, vi } from 'vitest';

const { find_first, edge_cached } = vi.hoisted(() => ({
	find_first: vi.fn(),
	edge_cached: vi.fn(async (_key: string, _times: unknown, compute: () => Promise<unknown>) =>
		compute()
	)
}));

vi.mock('$server/db/client', () => ({
	db: { query: { show: { findFirst: find_first } } }
}));

vi.mock('$server/edge_cache', () => ({
	edge_cached
}));

import { load } from './+page.server';

type LoadEvent = Parameters<typeof load>[0];

function make_event(transcript: { id: string } | null): LoadEvent {
	const url = new URL('https://syntax.fm/show/1/react-tools/transcript');
	return {
		url,
		request: new Request(url),
		route: { id: '/(site)/show/[show_number]/[slug]/transcript' },
		locals: {},
		parent: async () => ({
			show: { number: 1, transcript },
			meta: {
				title: 'Transcript: React Tools - Syntax #1',
				canonical: url.href
			}
		})
	} as unknown as LoadEvent;
}

beforeEach(() => {
	find_first.mockReset();
	edge_cached.mockClear();
});

describe('episode transcript load', () => {
	it('skips the database and marks noindex when the episode has no transcript', async () => {
		const result = await load(make_event(null));

		expect(edge_cached).not.toHaveBeenCalled();
		expect(find_first).not.toHaveBeenCalled();
		expect(result).toEqual({
			transcript: null,
			meta: {
				title: 'Transcript: React Tools - Syntax #1',
				canonical: 'https://syntax.fm/show/1/react-tools/transcript',
				noindex: true
			}
		});
	});

	it('loads and returns utterances when the episode has a transcript', async () => {
		const utterances = [{ speaker: 0, start: 0, end: 4, transcript_value: 'Welcome to Syntax!' }];
		find_first.mockResolvedValue({ transcript: { id: 'tr-1', utterances } });

		const result = await load(make_event({ id: 'tr-1' }));

		expect(edge_cached).toHaveBeenCalledOnce();
		expect(find_first).toHaveBeenCalledOnce();
		expect(result).toEqual({
			transcript: { id: 'tr-1', utterances }
		});
	});
});
