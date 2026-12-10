// Meta descriptions: one plain sentence or two per page, short enough that search results show it all.

// Past this, search results cut a description off
export const MAX_DESCRIPTION_LENGTH = 160;

// Shorter than this, an opening line doesn't describe an episode ("Welcome!")
const MIN_SUMMARY_LENGTH = 30;

/** Ends on a whole word, with an ellipsis when something was left out. */
export function clip_description(text: string, max_length = MAX_DESCRIPTION_LENGTH): string {
	const one_line = text.replace(/\s+/g, ' ').trim();
	if (one_line.length <= max_length) return one_line;
	const cut = one_line.slice(0, max_length - 1);
	const last_space = cut.lastIndexOf(' ');
	return `${(last_space > 0 ? cut.slice(0, last_space) : cut).replace(/[\s,;:—–-]+$/, '')}…`;
}

function plain_text(markdown: string): string {
	return markdown
		.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/<[^>]+>/g, ' ')
		.replace(/\\([^\w\s])/g, '$1')
		.replace(/(\*\*|__|`)/g, '')
		.replace(/(^|\W)[*_]([^*_]+)[*_](?=\W|$)/g, '$1$2')
		.replace(/\s+/g, ' ')
		.trim();
}

// Lists, headings, quotes, tables, code and rules aren't prose
const NOT_PROSE = /^(?:#|[*+-]\s|\d+[.)]\s|>|\||```|~~~|---|===|<)/;

/**
 * The paragraph an episode's notes open with, which says what it's about. Null when they go straight
 * into links. Anything after the first heading is sponsors and notes.
 */
export function notes_summary(show_notes: string | null | undefined): string | null {
	for (const block of (show_notes ?? '').split(/\n\s*\n/)) {
		const text = block.trim();
		if (!text) continue;
		if (NOT_PROSE.test(text)) return null;
		// A heading can follow the paragraph without a blank line
		const summary = plain_text(text.split(/\n(?=#)/)[0]);
		if (summary.length >= MIN_SUMMARY_LENGTH) return summary;
	}
	return null;
}

/** What an episode is about: its AI note, else its notes' opening paragraph, else its title. */
export function episode_summary(episode: {
	number: number;
	title: string;
	show_notes: string | null | undefined;
	ai_description: string | null | undefined;
}): string {
	return (
		episode.ai_description?.trim() ||
		notes_summary(episode.show_notes) ||
		`${episode.title}: episode ${episode.number} of Syntax, the web development and AI engineering podcast with Wes Bos, Scott Tolinski, and CJ Reynolds.`
	);
}
