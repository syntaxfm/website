/**
 * A path on this site and nothing else (no other host, query or fragment), exactly as a page's
 * URL gives it (`page.url.pathname`), or null.
 */
export function parse_page_path(text: string | null): string | null {
	if (!text?.startsWith('/') || text.length > 300) return null;
	const url = new URL(text, 'http://localhost');
	const is_only_a_path =
		url.host === 'localhost' && url.pathname === text && !url.search && !url.hash;
	return is_only_a_path ? text : null;
}
