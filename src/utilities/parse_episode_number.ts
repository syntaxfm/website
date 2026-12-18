const EPISODE_NUMBER_PATTERN = /^(?:#|ep\.?)?\s*(\d{1,6})$/i;

/** Reads an episode number from search text like `987`, `#987`, `Ep 987` or `Ep. 987`. */
export function parse_episode_number(text: string): number | null {
	const match = EPISODE_NUMBER_PATTERN.exec(text.trim());
	return match ? Number(match[1]) : null;
}
