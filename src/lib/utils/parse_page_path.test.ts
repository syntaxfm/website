import { describe, expect, it } from 'vitest';
import { parse_page_path } from './parse_page_path';

describe('parse_page_path', () => {
	it('keeps a path on this site', () => {
		expect(parse_page_path('/')).toBe('/');
		expect(parse_page_path('/guest/wes-bos')).toBe('/guest/wes-bos');
		expect(parse_page_path('/guest/jos%C3%A9')).toBe('/guest/jos%C3%A9');
	});

	it('turns down anything that is not only a path', () => {
		expect(parse_page_path(null)).toBeNull();
		expect(parse_page_path('')).toBeNull();
		expect(parse_page_path('guest/wes-bos')).toBeNull();
		expect(parse_page_path('https://example.com/')).toBeNull();
		expect(parse_page_path('//example.com/page')).toBeNull();
		expect(parse_page_path('/\\example.com/page')).toBeNull();
		expect(parse_page_path('/videos?topic=css')).toBeNull();
		expect(parse_page_path('/about#team')).toBeNull();
		expect(parse_page_path('/a/../admin')).toBeNull();
		expect(parse_page_path('/hello world')).toBeNull();
		expect(parse_page_path(`/${'a'.repeat(300)}`)).toBeNull();
	});
});
