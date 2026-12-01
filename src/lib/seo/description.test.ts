import { describe, expect, it } from 'vitest';
import { clip_description, episode_summary, notes_summary } from './description';

describe('clip_description', () => {
	it('leaves a short one alone, on one line', () => {
		expect(clip_description('Wes and Scott\n talk CSS.')).toBe('Wes and Scott talk CSS.');
	});

	it('ends a long one on a whole word', () => {
		const clipped = clip_description('word, '.repeat(60));

		expect(clipped.length).toBeLessThanOrEqual(160);
		expect(clipped).toMatch(/word…$/);
	});
});

describe('notes_summary', () => {
	it('is the opening paragraph, without its Markdown', () => {
		expect(
			notes_summary(
				'\t\nIn this episode **Wes** and Scott talk with [Ian Ramzy](https://x.com) about `ZipCall.io`.\n\n## Sentry - Sponsor\n\nBuy Sentry.'
			)
		).toBe('In this episode Wes and Scott talk with Ian Ramzy about ZipCall.io.');
	});

	it('stops at a heading that follows without a blank line', () => {
		expect(notes_summary('Wes and Scott talk all about testing today!\n## Sponsor\nBuy it.')).toBe(
			'Wes and Scott talk all about testing today!'
		);
	});

	it.each([
		['## Show Notes\n* [Wes](https://wesbos.com)'],
		['* [Wes](https://wesbos.com)\n\nThis is a paragraph about something else entirely.'],
		[''],
		[null]
	])('is null when the notes do not open with one: %j', (show_notes) => {
		expect(notes_summary(show_notes)).toBeNull();
	});
});

describe('episode_summary', () => {
	const episode = {
		number: 2,
		title: 'WebRTC',
		show_notes: '## Show Notes',
		ai_description: null
	};

	it('prefers the AI note, then the notes, then names the episode', () => {
		expect(episode_summary({ ...episode, ai_description: 'All about WebRTC.' })).toBe(
			'All about WebRTC.'
		);
		expect(
			episode_summary({ ...episode, show_notes: 'Wes and Scott talk about WebRTC and cameras.' })
		).toBe('Wes and Scott talk about WebRTC and cameras.');
		expect(episode_summary(episode)).toMatch(/^WebRTC: episode 2 of Syntax/);
	});
});
