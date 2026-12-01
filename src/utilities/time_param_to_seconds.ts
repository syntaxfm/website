/** Seconds in a `?t=` value: `1:02:03`, `62:03`, `3723` or `1h2m3s`. NaN when it isn't a time. */
export function time_param_to_seconds(time: string): number {
	const units = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i.exec(time);
	if (units && time) {
		const [hours, minutes, seconds] = units.slice(1).map((part) => Number(part ?? 0));
		return hours * 3600 + minutes * 60 + seconds;
	}
	const parts = time.split(':').map((part) => (part === '' ? NaN : Number(part)));
	if (parts.length > 3) return NaN;
	return parts.reduce((total, part) => total * 60 + part, 0);
}

/**
 * Where a shared link starts playing: its `?t=`, or the `#t=` of a timestamp link opened on its own.
 * Null when it doesn't say.
 */
export function get_start_seconds(href: string): number | null {
	const { searchParams: params, hash } = new URL(href);
	const time = params.get('t') ?? /^#t=(.+)$/.exec(hash)?.[1];
	if (!time) return null;
	const seconds = time_param_to_seconds(decodeURIComponent(time));
	return seconds > 0 ? seconds : null;
}
