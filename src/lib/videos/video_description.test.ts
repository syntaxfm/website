import { describe, expect, it } from 'vitest';
import { tsToS } from '$utilities/format_time';
import {
	chapters_as_topics,
	read_video_description,
	to_iso_duration,
	video_summary
} from './video_description';

describe('read_video_description', () => {
	it('keeps the prose and leaves out links and promos', () => {
		const description = [
			'In this video, I talk about the difference between display block and display inline elements.',
			'',
			'In this video series, I teach you how to build your first website.',
			'',
			'The best shared web hosting',
			'http://www.bluehost.com/track/leveluptutorials/',
			'',
			'https://www.patreon.com/leveluptuts',
			'Subscribe to Level Up Pro for extra features!'
		].join('\n');

		expect(read_video_description(description)).toEqual({
			paragraphs: [
				'In this video, I talk about the difference between display block and display inline elements.',
				'In this video series, I teach you how to build your first website.'
			],
			chapters: []
		});
	});

	it('reads three or more timestamps as chapters', () => {
		const { paragraphs, chapters } = read_video_description(
			['We dig into Docker.', '00:00 Intro', '02:15 - Images', '1:03:20 Wrap up'].join('\n')
		);
		expect(paragraphs).toEqual(['We dig into Docker.']);
		expect(chapters).toEqual([
			{ seconds: 0, label: 'Intro' },
			{ seconds: 135, label: 'Images' },
			{ seconds: 3800, label: 'Wrap up' }
		]);
	});

	it('leaves a lone timestamp in the prose', () => {
		const { paragraphs, chapters } = read_video_description('At 2:15 we break it.');
		expect(chapters).toEqual([]);
		expect(paragraphs).toEqual(['At 2:15 we break it.']);
	});
});

describe('chapters_as_topics', () => {
	it('gives chapters the time and text of transcript topics', () => {
		const topics = chapters_as_topics([
			{ seconds: 0, label: 'Intro' },
			{ seconds: 135, label: 'Images' },
			{ seconds: 3800, label: 'Wrap up' }
		]);
		expect(topics).toEqual([
			{ time: '0:00', text: 'Intro' },
			{ time: '2:15', text: 'Images' },
			{ time: '1:03:20', text: 'Wrap up' }
		]);
		expect(topics.map((topic) => tsToS(topic.time))).toEqual([0, 135, 3800]);
	});
});

describe('to_iso_duration', () => {
	it('writes seconds as an ISO 8601 duration', () => {
		expect(to_iso_duration(276)).toBe('PT4M36S');
		expect(to_iso_duration(3600)).toBe('PT1H');
		expect(to_iso_duration(3723)).toBe('PT1H2M3S');
		expect(to_iso_duration(0)).toBe('PT0S');
	});
});

describe('video_summary', () => {
	const video = {
		title: 'Sass Mixins',
		paragraphs: [],
		tags: [{ name: 'CSS' }, { name: 'Sass' }],
		duration_seconds: 605
	};

	it('is the description when it says something', () => {
		const paragraphs = ['In this video, I talk about mixins and', 'when to use them.'];

		expect(video_summary({ ...video, paragraphs })).toBe(
			'In this video, I talk about mixins and when to use them.'
		);
	});

	it('names the video, its length and its topics when there is none', () => {
		expect(video_summary(video)).toBe(
			'Sass Mixins: a 10 minute video about CSS, Sass from Syntax, the podcast and YouTube channel for web developers.'
		);
		expect(video_summary({ ...video, tags: [], duration_seconds: null })).toBe(
			'Sass Mixins: a video from Syntax, the podcast and YouTube channel for web developers.'
		);
	});
});
