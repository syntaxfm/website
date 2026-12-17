import { expect, it, vi } from 'vitest';
import { GET } from './+server';

const env = vi.hoisted(() => ({ PUBLIC_URL: 'syntax.fm' }));
vi.mock('$app/env/public', () => env);

async function read_robots(host: string) {
	env.PUBLIC_URL = host;
	const response = await GET({ setHeaders: vi.fn() } as unknown as Parameters<typeof GET>[0]);
	return response.text();
}

it('keeps type, topic and pagination crawlable in any order', async () => {
	const robots = await read_robots('syntax.fm');
	expect(robots).toContain('Sitemap: https://syntax.fm/sitemap.xml');
	const rules = robots.split('\n').filter((line) => line.startsWith('Disallow: '));
	expect(rules.filter((rule) => rule.startsWith('Disallow: /videos'))).toEqual([]);
	expect(rules.filter((rule) => rule.includes('?'))).toEqual([
		'Disallow: /*?fresh=',
		'Disallow: /*?*&fresh='
	]);
});

it('still closes previews to all crawlers', async () => {
	expect(await read_robots('beta.syntax.fm')).toBe('User-agent: *\nDisallow: /');
});
