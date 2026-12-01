import { describe, expect, it } from 'vitest';
import { parse_show_number } from './parse_show_number';

describe('parse_show_number', () => {
	it.each([
		['900', 900],
		['0', 0],
		['1057', 1057]
	])('reads %s', (path, number) => {
		expect(parse_show_number(path)).toBe(number);
	});

	it.each(['1.057e3', '1057x', 'ull', '99999', '-1', ' 900', '', 'About Syntax'])(
		'refuses "%s"',
		(path) => {
			expect(parse_show_number(path)).toBeNull();
		}
	);
});
