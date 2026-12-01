import { describe, expect, it } from 'vitest';
import { html_to_text } from './html_to_text';

describe('html_to_text', () => {
	it('keeps the words and drops the markup, styles and comments', () => {
		expect(
			html_to_text(
				'<head><title>No</title></head><style>p{color:red}</style><!-- x --><h1>Snack Pack</h1><p>Svelte&nbsp;5 &amp; <b>runes</b></p>'
			)
		).toBe('Snack Pack Svelte 5 & runes');
	});

	it('decodes numbered entities and drops preview padding', () => {
		expect(html_to_text('Hi&#8217;s &#x1F371;\u200c\u034f there')).toBe('Hi’s 🍱 there');
	});
});
