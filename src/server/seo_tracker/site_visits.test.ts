import { describe, expect, it, vi } from 'vitest';
import type { Actor } from '$server/auth/authorization';

vi.mock('$app/env/private', () => ({ PLAUSIBLE_API_KEY: 'test-key' }));

const { get_site_visits, group_missing_pages, weekly_series, whole_weeks } =
	await import('./site_visits');

const ADMIN: Actor = { id: 'admin-1', profile_id: 'profile-1', roles: ['admin'] };
const WEDNESDAY = new Date('2026-12-02T17:00:00Z');

describe('whole_weeks', () => {
	it('ends on the Sunday before a weekday', () => {
		expect(whole_weeks(WEDNESDAY, 4)).toEqual(['2026-11-02', '2026-11-29']);
	});

	it('leaves out the week a Sunday is still in', () => {
		expect(whole_weeks(new Date('2026-11-29T23:00:00Z'), 1)).toEqual(['2026-11-16', '2026-11-22']);
	});

	it('includes the week a Monday just ended', () => {
		expect(whole_weeks(new Date('2026-11-30T01:00:00Z'), 1)).toEqual(['2026-11-23', '2026-11-29']);
	});
});

describe('weekly_series', () => {
	it('lines each channel up with every week, 0 where Plausible has no row', () => {
		const { weeks, series } = weekly_series(
			{
				time_labels: ['2026-11-16', '2026-11-23'],
				rows: [
					{ dimensions: ['2026-11-16', 'Organic Search'], metrics: [120] },
					{ dimensions: ['2026-11-23', 'Organic Search'], metrics: [140] },
					{ dimensions: ['2026-11-23', 'AI Assistants'], metrics: [9] }
				]
			},
			['Organic Search', 'AI Assistants']
		);
		expect(weeks).toEqual(['2026-11-16', '2026-11-23']);
		expect(series.get('Organic Search')).toEqual([120, 140]);
		expect(series.get('AI Assistants')).toEqual([0, 9]);
	});
});

describe('group_missing_pages', () => {
	it('adds up hits per page and keeps where people came from most', () => {
		const pages = group_missing_pages({
			time_labels: [],
			rows: [
				{ dimensions: ['/show/9999', 'www.google.com'], metrics: [5] },
				{ dimensions: ['/old-page', '/show/1060/alchemy'], metrics: [2] },
				{ dimensions: ['/show/9999', '/videos'], metrics: [3] },
				{ dimensions: ['/show/9999', '(none)'], metrics: [4] }
			]
		});
		expect(pages).toEqual([
			{ page: '/show/9999', hits: 12, from: ['www.google.com', '/videos'] },
			{ page: '/old-page', hits: 2, from: ['/show/1060/alchemy'] }
		]);
	});
});

describe('get_site_visits', () => {
	function plausible_fetch(answer: (query: Record<string, unknown>) => Response) {
		return vi.fn<typeof fetch>(async (_url, init) =>
			answer(JSON.parse(String(init?.body)) as Record<string, unknown>)
		);
	}

	it('asks Plausible about syntax.fm with the key, and keeps the lists that answered', async () => {
		const fetch_fn = plausible_fetch((query) => {
			const dimensions = query.dimensions as string[];
			if (dimensions[0] === 'event:page') {
				return Response.json(
					{ error: 'The goal `404` is not configured for this site' },
					{ status: 400 }
				);
			}
			if (dimensions[0] === 'time:week') {
				return Response.json({
					results: [{ dimensions: ['2026-11-23', 'AI Assistants'], metrics: [7] }],
					meta: { time_labels: ['2026-11-16', '2026-11-23'] }
				});
			}
			return Response.json({ results: [{ dimensions: ['chatgpt.com'], metrics: [5] }] });
		});

		const visits = await get_site_visits(ADMIN, WEDNESDAY, fetch_fn);

		const [, init] = fetch_fn.mock.calls[0];
		expect(new Headers(init?.headers).get('authorization')).toBe('Bearer test-key');
		expect(JSON.parse(String(init?.body))).toMatchObject({ site_id: 'syntax.fm' });
		expect(visits).toMatchObject({
			is_online: true,
			weeks: ['2026-11-16', '2026-11-23'],
			search_visits: [0, 0],
			ai_visits: [0, 7],
			recent_range: ['2026-11-02', '2026-11-29'],
			ai_sources: [{ source: 'chatgpt.com', visits: 5 }],
			missing_pages: null,
			errors: [
				{
					list: 'broken links',
					message: 'Plausible 400: The goal `404` is not configured for this site'
				}
			]
		});
	});

	it('refuses anyone but an admin', async () => {
		const fetch_fn = plausible_fetch(() => Response.json({ results: [] }));
		await expect(
			get_site_visits({ id: 'user-1', profile_id: 'profile-2', roles: [] }, WEDNESDAY, fetch_fn)
		).rejects.toThrow();
		expect(fetch_fn).not.toHaveBeenCalled();
	});
});
