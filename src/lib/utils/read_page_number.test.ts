import { describe, expect, it } from 'vitest';
import { read_page_number } from './read_page_number';

describe('read_page_number', () => {
	it('reads a page', () => {
		expect(read_page_number(new URLSearchParams('page=3'))).toBe(3);
	});

	it.each(['', 'page=', 'page=0', 'page=-2', 'page=1.5', 'page=two', 'page=99999999'])(
		'is the first page for "%s"',
		(search) => {
			expect(read_page_number(new URLSearchParams(search))).toBe(1);
		}
	);
});
