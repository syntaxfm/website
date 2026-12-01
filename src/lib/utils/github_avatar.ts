// Twice the size shown, for sharp screens
const PIXEL_DENSITY = 2;

/**
 * A GitHub user's picture for a box this many CSS pixels wide. Asked for by size: the originals are
 * up to 300 KB. `null` is a real GitHub user, whose picture is a blank one.
 */
export function github_avatar(username: string | null | undefined, css_pixels: number): string {
	return `https://github.com/${username || 'null'}.png?size=${css_pixels * PIXEL_DENSITY}`;
}
