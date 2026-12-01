// One address per page. The same Worker can answer on syntax.fm, www, an old beta and plain http;
// search engines should only ever see one of them.

// Called by programs with their own addresses (cron, MCP clients, API readers), which needn't follow
// a redirect or would lose their token to it
const FIXED_PATHS = /^\/(?:api|cron|mcp|webhooks|\.well-known)(?:\/|$)/;

const SITE_DOMAIN = 'syntax.fm';

function is_site_host(hostname: string): boolean {
	return hostname === SITE_DOMAIN || hostname.endsWith(`.${SITE_DOMAIN}`);
}

/**
 * Where a request should have gone, or null when it's already there. `public_host` is this build's
 * own host (PUBLIC_URL); local development isn't on syntax.fm, so it's never redirected.
 */
export function canonical_redirect(url: URL, method: string, public_host: string): string | null {
	if (!is_site_host(url.hostname) || !is_site_host(public_host)) return null;
	if (method !== 'GET' && method !== 'HEAD') return null;
	if (FIXED_PATHS.test(url.pathname)) return null;
	if (url.hostname === public_host && url.protocol === 'https:') return null;
	return `https://${public_host}${url.pathname}${url.search}`;
}

/** Headers for every response. Only /embed may be shown inside another site's page. */
export function security_headers(url: URL, is_page: boolean): Record<string, string> {
	const headers: Record<string, string> = {
		'x-content-type-options': 'nosniff',
		'referrer-policy': 'strict-origin-when-cross-origin'
	};
	// Two years, as syntax.fm already sent before it moved here
	if (is_site_host(url.hostname)) headers['strict-transport-security'] = 'max-age=63072000';
	if (is_page && !url.pathname.startsWith('/embed/')) {
		headers['content-security-policy'] = "frame-ancestors 'self'";
	}
	// Data and parts of other pages, not pages of their own. Share images stay findable.
	const is_share_page = is_page && url.pathname.startsWith('/og/');
	if (is_share_page || /^\/(?:api|search-index)\//.test(url.pathname)) {
		headers['x-robots-tag'] = 'noindex';
	}
	return headers;
}
