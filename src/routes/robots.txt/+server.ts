import { PUBLIC_URL } from '$app/env/public';
import { PRODUCTION_HOST } from '$const';

// Only the production site is crawlable; betas and previews would show up as duplicate content.
// Search and AI crawlers are all welcome (the terms allow quoting with credit), so there are no
// rules by name: one group everyone reads can't go out of date.
// Keep /videos?page=2 and detail pages crawlable. Filter combinations and temporary deploy
// retries duplicate those pages, and crawlers can encounter the parameters in any order.

export const GET = async function GET({ setHeaders }) {
	const robots_txt =
		PUBLIC_URL === PRODUCTION_HOST
			? `User-agent: *
Disallow: /admin
Disallow: /login
Disallow: /logout
Disallow: /api
Disallow: /videos?*type=
Disallow: /videos?*topic=
Disallow: /videos?*order=
Disallow: /videos?*perPage=
Disallow: /*?fresh=
Disallow: /*?*&fresh=

Sitemap: https://${PUBLIC_URL}/sitemap.xml`
			: `User-agent: *
Disallow: /`;

	setHeaders({
		'cache-control': 'max-age=0, s-maxage=3600',
		'Content-Type': 'text/plain'
	});

	return new Response(robots_txt);
};
