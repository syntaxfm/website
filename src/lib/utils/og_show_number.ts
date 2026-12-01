/**
 * The episode a share image path (/og/900.jpg) names, or null when it's a page title. Digits only:
 * `1.057e3` and `1057x` would otherwise draw one episode and be stored as another's image.
 */
export function og_show_number(show_number_or_title: string): number | null {
	return /^[0-9]{1,4}$/.test(show_number_or_title) ? Number(show_number_or_title) : null;
}
