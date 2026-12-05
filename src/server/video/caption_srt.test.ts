import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
	count_overlapping_cues,
	deoverlap_caption_cues,
	format_srt,
	format_srt_time,
	parse_srt
} from './caption_srt';

const fixture_srt = readFileSync(new URL('./fixtures/captions.srt', import.meta.url), 'utf8');

describe('parse_srt', () => {
	it('reads each caption with its times in seconds', () => {
		const cues = parse_srt(fixture_srt);
		expect(cues).toHaveLength(40);
		expect(cues[0]).toEqual({
			start: 0.08,
			end: 3.2,
			text: "Hey, what's up? This is Scott with Level"
		});
		expect(cues[1].start).toBe(1.6);
	});

	it('skips empty blocks and joins multi-line captions', () => {
		expect(
			parse_srt(
				'1\n00:00:01,000 --> 00:00:02,500\nhello\nthere\n\n2\n00:00:03,000 --> 00:00:04,000\n\n'
			)
		).toEqual([{ start: 1, end: 2.5, text: 'hello there' }]);
	});
});

describe('deoverlap_caption_cues & format_srt', () => {
	it('formats timestamps with hours, minutes, seconds and milliseconds', () => {
		expect(format_srt_time(0.08)).toBe('00:00:00,080');
		expect(format_srt_time(65.5)).toBe('00:01:05,500');
		expect(format_srt_time(3661.125)).toBe('01:01:01,125');
	});

	it('clamps YouTube rolling ASR overlaps while preserving genuine pauses', () => {
		const cues = [
			{ start: 0.48, end: 7.359, text: 'Line one' },
			{ start: 4.48, end: 9.36, text: 'Line two' },
			{ start: 7.359, end: 11.135, text: 'Line three' },
			// Genuine 2.5s pause after line three
			{ start: 13.635, end: 16.0, text: 'Line four' }
		];
		expect(count_overlapping_cues(cues)).toBe(2);

		const fixed = deoverlap_caption_cues(cues);
		expect(count_overlapping_cues(fixed)).toBe(0);
		expect(fixed).toEqual([
			{ start: 0.48, end: 4.48, text: 'Line one' },
			{ start: 4.48, end: 7.359, text: 'Line two' },
			{ start: 7.359, end: 11.135, text: 'Line three' },
			{ start: 13.635, end: 16.0, text: 'Line four' }
		]);
	});

	it('sorts out-of-order cues and never produces inverted timestamps', () => {
		const fixed = deoverlap_caption_cues([
			{ start: 5, end: 8, text: 'second' },
			{ start: 1, end: 6, text: 'first' },
			{ start: 5, end: 7, text: 'same start' }
		]);
		expect(count_overlapping_cues(fixed)).toBe(0);
		expect(fixed).toEqual([
			{ start: 1, end: 5, text: 'first' },
			{ start: 5, end: 5, text: 'second' },
			{ start: 5, end: 7, text: 'same start' }
		]);
	});

	it('eliminates all overlaps when serializing the YouTube ASR fixture', () => {
		const raw = parse_srt(fixture_srt);
		expect(count_overlapping_cues(raw)).toBe(39);

		const reparsed = parse_srt(format_srt(raw));
		expect(reparsed).toHaveLength(raw.length);
		expect(count_overlapping_cues(reparsed)).toBe(0);
		expect(reparsed[0]).toEqual({
			start: 0.08,
			end: 1.6,
			text: "Hey, what's up? This is Scott with Level"
		});
		expect(reparsed[1].start).toBe(1.6);
		expect(reparsed[1].end).toBe(3.2);
	});

	it('round-trips non-overlapping cues without altering timing or text', () => {
		const cues = [
			{ start: 0.08, end: 3.2, text: "Hey, what's up? This is Scott with Level Up Tuts" },
			{ start: 3.2, end: 6.45, text: 'Talking about Claude Code and MCP servers' }
		];
		expect(parse_srt(format_srt(cues))).toEqual(cues);
	});
});
