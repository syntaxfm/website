import { describe, expect, it } from 'vitest';
import { parse_episode_number } from './parse_episode_number';

describe('parse_episode_number', () => {
	it('reads a bare number', () => {
		expect(parse_episode_number('987')).toBe(987);
		expect(parse_episode_number('  42 ')).toBe(42);
	});

	it('reads #, Ep and Ep. prefixes in any case', () => {
		expect(parse_episode_number('#987')).toBe(987);
		expect(parse_episode_number('Ep 987')).toBe(987);
		expect(parse_episode_number('ep987')).toBe(987);
		expect(parse_episode_number('EP. 987')).toBe(987);
		expect(parse_episode_number('Ep.987')).toBe(987);
	});

	it('ignores text that is not just an episode number', () => {
		expect(parse_episode_number('')).toBeNull();
		expect(parse_episode_number('svelte')).toBeNull();
		expect(parse_episode_number('Svelte 5')).toBeNull();
		expect(parse_episode_number('987 svelte')).toBeNull();
		expect(parse_episode_number('Ep')).toBeNull();
		expect(parse_episode_number('1.5')).toBeNull();
	});
});
