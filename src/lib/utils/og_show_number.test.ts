import { describe, expect, it } from 'vitest';
import { og_show_number } from './og_show_number';

describe('og_show_number', () => {
	it.each([
		['900', 900],
		['0', 0],
		['1057', 1057]
	])('reads %s as an episode', (path, number) => {
		expect(og_show_number(path)).toBe(number);
	});

	it.each(['1.057e3', '1057x', '-1', ' 900', '', 'About Syntax'])(
		'reads "%s" as a page title',
		(path) => {
			expect(og_show_number(path)).toBeNull();
		}
	);
});
