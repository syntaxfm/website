import { describe, expect, it } from 'vitest';
import { github_avatar } from './github_avatar';

describe('github_avatar', () => {
	it('asks for twice the size shown', () => {
		expect(github_avatar('wesbos', 70)).toBe('https://github.com/wesbos.png?size=140');
	});

	it('falls back to a blank picture', () => {
		expect(github_avatar('', 50)).toBe('https://github.com/null.png?size=100');
		expect(github_avatar(null, 50)).toBe('https://github.com/null.png?size=100');
	});
});
