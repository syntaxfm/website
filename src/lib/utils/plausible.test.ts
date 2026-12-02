import { describe, expect, it } from 'vitest';
import { referrer_label } from './plausible';

describe('referrer_label', () => {
	const origin = 'https://syntax.fm';

	it('gives the path for a page on this site', () => {
		expect(referrer_label('https://syntax.fm/show/1060/alchemy?t=10', origin)).toBe(
			'/show/1060/alchemy'
		);
	});

	it('gives the host for another site', () => {
		expect(referrer_label('https://www.google.com/', origin)).toBe('www.google.com');
	});

	it('calls an empty referrer direct', () => {
		expect(referrer_label('', origin)).toBe('(direct)');
	});

	it('keeps a referrer that is not a URL as it is', () => {
		expect(referrer_label('not a url', origin)).toBe('not a url');
	});
});
