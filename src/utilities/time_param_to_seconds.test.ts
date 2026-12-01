import { describe, expect, it } from 'vitest';
import { get_start_seconds, time_param_to_seconds } from './time_param_to_seconds';

describe('time_param_to_seconds', () => {
	it.each([
		['0:23:35', 1415],
		['23:35', 1415],
		['1415', 1415],
		['1h2m3s', 3723],
		['90s', 90],
		['0', 0]
	])('reads %s', (time, seconds) => {
		expect(time_param_to_seconds(time)).toBe(seconds);
	});

	it.each(['', 'soon', '1:2:3:4', '1::2'])('refuses "%s"', (time) => {
		expect(time_param_to_seconds(time)).toBeNaN();
	});
});

describe('get_start_seconds', () => {
	it.each([
		['https://syntax.fm/show/900/css?t=0:23:35', 1415],
		['https://syntax.fm/show/900/css?t=0%3A23%3A35', 1415],
		['https://syntax.fm/show/900/css#t=08:06', 486]
	])('starts %s at its time', (href, seconds) => {
		expect(get_start_seconds(href)).toBe(seconds);
	});

	it.each([
		'https://syntax.fm/show/900/css',
		'https://syntax.fm/show/900/css?t=0',
		'https://syntax.fm/show/900/css?t=nope',
		// A transcript passage's anchor
		'https://syntax.fm/show/900/css/transcript#t-486'
	])('has no start for %s', (href) => {
		expect(get_start_seconds(href)).toBeNull();
	});
});
