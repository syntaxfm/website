const ENTITIES: Readonly<Record<string, string>> = {
	amp: '&',
	lt: '<',
	gt: '>',
	quot: '"',
	apos: "'",
	nbsp: ' '
};

function decode_entity(entity: string, name: string): string {
	if (name.startsWith('#')) {
		const is_hex = name[1]?.toLowerCase() === 'x';
		const code = Number.parseInt(name.slice(is_hex ? 2 : 1), is_hex ? 16 : 10);
		return Number.isInteger(code) && code > 0 && code <= 0x10ffff
			? String.fromCodePoint(code)
			: ' ';
	}
	return ENTITIES[name.toLowerCase()] ?? entity;
}

/** Text with its HTML entities (&amp;, &quot;, &#39;…) turned back into characters. */
export function decode_html_entities(text: string): string {
	return text.replace(/&(#x?[0-9a-f]+|\w+);/gi, decode_entity);
}

/** The words of an HTML document, such as an email, on one line. */
export function html_to_text(html: string): string {
	return (
		decode_html_entities(
			html
				.replace(/<!--[\s\S]*?-->/g, ' ')
				.replace(/<(style|script|head|title)\b[\s\S]*?<\/\1>/gi, ' ')
				.replace(/<[^>]+>/g, ' ')
		)
			// Emails pad their preview line with invisible characters
			.replace(/[\u00ad\u034f\u200b-\u200f\u2007\u2060\ufeff]/g, '')
			.replace(/\s+/g, ' ')
			.trim()
	);
}
