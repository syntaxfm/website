/**
 * The episode number a URL part names, or null when it isn't one. Digits only: `900x` and
 * `1.057e3` would otherwise answer as an episode at a second address.
 */
export function parse_show_number(text: string): number | null {
	return /^[0-9]{1,4}$/.test(text) ? Number(text) : null;
}
