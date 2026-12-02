// Custom events for Plausible. Its script loads only on syntax.fm (hooks.server.ts) and is deferred,
// so a call can come first: it waits in plausible.q, which the script replays when it loads.

// The 404 page's event. A goal of the same name in Plausible's site settings counts it.
export const MISSING_PAGE_EVENT = '404';
// Where the visitor was before a 404: a path on this site, another site's host, or (direct)
export const MISSING_PAGE_FROM_PROP = 'from';

type PlausibleFunction = {
	(...args: unknown[]): void;
	q?: unknown[][];
};

function queue_until_loaded(): PlausibleFunction {
	const queued: PlausibleFunction = (...args) => {
		(queued.q ??= []).push(args);
	};
	return queued;
}

export function track_plausible_event(event: string, props: Record<string, string>): void {
	const page_window = window as Window & { plausible?: PlausibleFunction };
	page_window.plausible ??= queue_until_loaded();
	page_window.plausible(event, { props });
}

// A referrer as a 404's "from": this site's path, another site's host, or (direct) when empty
export function referrer_label(referrer: string, origin: string): string {
	if (!referrer) return '(direct)';
	try {
		const url = new URL(referrer);
		return url.origin === origin ? url.pathname : url.host;
	} catch {
		return referrer;
	}
}
