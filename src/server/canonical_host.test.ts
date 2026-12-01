import { describe, expect, it } from 'vitest';
import { canonical_redirect, security_headers } from './canonical_host';

function redirect_for(href: string, public_host = 'syntax.fm', method = 'GET') {
	return canonical_redirect(new URL(href), method, public_host);
}

describe('canonical_redirect', () => {
	it.each([
		['http://syntax.fm/about', 'https://syntax.fm/about'],
		['https://www.syntax.fm/show/900/css?t=1:00', 'https://syntax.fm/show/900/css?t=1:00'],
		['http://www.syntax.fm/', 'https://syntax.fm/'],
		['https://beta.syntax.fm/videos', 'https://syntax.fm/videos']
	])('sends %s to %s in one step', (from, to) => {
		expect(redirect_for(from)).toBe(to);
	});

	it('leaves the site itself alone', () => {
		expect(redirect_for('https://syntax.fm/about')).toBeNull();
	});

	it('keeps a beta build on beta, over https', () => {
		expect(redirect_for('https://beta.syntax.fm/about', 'beta.syntax.fm')).toBeNull();
		expect(redirect_for('http://beta.syntax.fm/about', 'beta.syntax.fm')).toBe(
			'https://beta.syntax.fm/about'
		);
	});

	it('never redirects local development', () => {
		expect(redirect_for('http://localhost:5740/about', 'localhost')).toBeNull();
		expect(redirect_for('https://syntax.robo.online/about', 'localhost')).toBeNull();
	});

	it.each([
		'https://beta.syntax.fm/api/shows',
		'https://beta.syntax.fm/webhooks/refresh',
		'https://beta.syntax.fm/mcp',
		'https://beta.syntax.fm/.well-known/oauth-protected-resource/mcp'
	])('leaves programs where they call: %s', (href) => {
		expect(redirect_for(href)).toBeNull();
	});

	it('never redirects a form or command', () => {
		expect(redirect_for('https://beta.syntax.fm/potluck', 'syntax.fm', 'POST')).toBeNull();
	});
});

describe('security_headers', () => {
	it('keeps pages out of frames, except the embed', () => {
		const page = security_headers(new URL('https://syntax.fm/about'), true);
		expect(page['content-security-policy']).toBe("frame-ancestors 'self'");
		const embed = security_headers(new URL('https://syntax.fm/embed/900'), true);
		expect(embed['content-security-policy']).toBeUndefined();
	});

	it('keeps data and share pages out of search, but not share images or pages', () => {
		const robots = (path: string, is_page: boolean) =>
			security_headers(new URL(`https://syntax.fm${path}`), is_page)['x-robots-tag'];
		expect(robots('/api/shows', false)).toBe('noindex');
		expect(robots('/search-index/shows.json', false)).toBe('noindex');
		expect(robots('/og/900', true)).toBe('noindex');
		expect(robots('/og/900.jpg', false)).toBeUndefined();
		expect(robots('/about', true)).toBeUndefined();
	});

	it('only promises https on the site', () => {
		expect(
			security_headers(new URL('http://localhost:5740/'), true)['strict-transport-security']
		).toBeUndefined();
	});
});
