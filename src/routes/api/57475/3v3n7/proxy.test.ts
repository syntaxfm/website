import type { RequestEvent } from '@sveltejs/kit';
import { afterEach, expect, it, vi } from 'vitest';
import { POST } from './+server';

afterEach(() => vi.unstubAllGlobals());

it('forwards browser signals and the Cloudflare visitor address without credentials', async () => {
	const body = '{"n":"pageview"}';
	const request = new Request('https://syntax.fm/api/57475/3v3n7', {
		method: 'POST',
		body,
		headers: {
			host: 'syntax.fm',
			cookie: 'session=private',
			authorization: 'Bearer private',
			'cf-connecting-ip': '192.0.2.1',
			'x-forwarded-for': '192.0.2.2',
			'true-client-ip': '192.0.2.3',
			'user-agent': 'browser',
			'accept-language': 'en',
			'sec-fetch-site': 'same-origin',
			'sec-ch-ua-platform': '"Linux"'
		}
	});
	const upstream = vi.fn(
		async (_url: string, _init: RequestInit) => new Response(null, { status: 202 })
	);
	vi.stubGlobal('fetch', upstream);

	const response = await POST({ request } as RequestEvent);
	expect(response.status).toBe(202);
	expect(upstream).toHaveBeenCalledTimes(1);
	const [url, init] = upstream.mock.calls[0];
	expect(url).toBe('https://plausible.io/api/event');
	expect(init.body).toBe(body);
	expect(Object.fromEntries(new Headers(init.headers))).toEqual({
		'content-type': request.headers.get('content-type'),
		'cf-connecting-ip': '192.0.2.1',
		'x-forwarded-for': '192.0.2.1',
		'user-agent': 'browser',
		'accept-language': 'en',
		'sec-fetch-site': 'same-origin',
		'sec-ch-ua-platform': '"Linux"'
	});
});
