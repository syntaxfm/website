import type { RequestHandler } from '@sveltejs/kit';
import optionsHandler from '../../optionsHandler';

export const OPTIONS = optionsHandler();

// Plausible uses these browser headers for bot filtering. Keep Host, cookies and credentials out.
// https://plausible.io/docs/proxy/introduction
const BROWSER_HEADERS = new Set([
	'user-agent',
	'accept',
	'accept-language',
	'origin',
	'referer',
	'pragma',
	'cache-control'
]);

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	const headers = new Headers({
		'content-type': request.headers.get('content-type') || 'text/plain'
	});
	for (const [name, value] of request.headers) {
		if (
			BROWSER_HEADERS.has(name) ||
			name.startsWith('sec-ch-ua') ||
			name.startsWith('sec-fetch-')
		) {
			headers.set(name, value);
		}
	}
	// Plausible prefers CF-Connecting-IP over X-Forwarded-For. Use the visitor's address for both.
	const ip = request.headers.get('cf-connecting-ip') || getClientAddress();
	headers.set('cf-connecting-ip', ip);
	headers.set('x-forwarded-for', ip);

	const res = await fetch('https://plausible.io/api/event', {
		method: 'POST',
		headers,
		body: await request.text()
	});
	return new Response(res.body, res);
};
