import { describe, expect, it, vi } from 'vitest';

vi.mock('$server/db/client', () => ({ db: {} }));
vi.mock('$app/env/private', () => ({}));

import videos_fixture from './fixtures/videos_list.json';
import { read_channel_video } from './channel_videos';
import { get_episode_duration_updates, is_site_video, pick_video_slug } from './video_sync';

function channel_video(index: number) {
	const video = read_channel_video(videos_fixture.items[index]);
	if (!video) throw new Error(`fixture item ${index} is not a public upload`);
	return video;
}

describe('is_site_video', () => {
	const episode_ids = new Set(['XPnpzSA8RlI']);

	it('keeps videos that are neither an episode nor a Short', () => {
		expect(is_site_video(channel_video(0), episode_ids)).toBe(true);
		expect(is_site_video(channel_video(1), episode_ids)).toBe(true);
	});

	it('leaves out podcast episodes and Shorts', () => {
		expect(is_site_video(channel_video(2), episode_ids)).toBe(false);
		expect(is_site_video(channel_video(3), episode_ids)).toBe(false);
	});
});

describe('pick_video_slug', () => {
	it('slugs the title', () => {
		expect(
			pick_video_slug('What the hell is going on with GitHub?', 'BvFD5dbnmik', new Set())
		).toBe('what-the-hell-is-going-on-with-github');
	});

	it('adds the video id when another content row has the slug', () => {
		const taken = new Set(['svelte-with-typescript-course-drop-party']);
		expect(pick_video_slug('Svelte with TypeScript Course Drop Party', 'AbC123xyz_-', taken)).toBe(
			'svelte-with-typescript-course-drop-party-abc123xyz_-'
		);
	});

	it('uses the video id when the title has nothing to slug', () => {
		expect(pick_video_slug('🔥🔥🔥', 'AbC123xyz_-', new Set())).toBe('abc123xyz_-');
	});
});

describe('get_episode_duration_updates', () => {
	const episode_video = channel_video(2);

	it('copies the video length onto the episode with that YouTube url', () => {
		const episodes = [
			{ id: 'show-1', youtube_url: `https://youtu.be/${episode_video.id}`, duration_seconds: null },
			{
				id: 'show-2',
				youtube_url: 'https://www.youtube.com/watch?v=AbC123xyz_-',
				duration_seconds: null
			}
		];
		expect(get_episode_duration_updates(episodes, [episode_video])).toEqual([
			{ id: 'show-1', duration_seconds: episode_video.duration_seconds }
		]);
	});

	it('skips episodes whose length is already stored', () => {
		const episodes = [
			{
				id: 'show-1',
				youtube_url: episode_video.id,
				duration_seconds: episode_video.duration_seconds
			}
		];
		expect(get_episode_duration_updates(episodes, [episode_video])).toEqual([]);
	});

	it('leaves live streams alone until YouTube has a length', () => {
		const episodes = [{ id: 'show-1', youtube_url: episode_video.id, duration_seconds: 3600 }];
		const live = { ...episode_video, duration_seconds: 0 };
		expect(get_episode_duration_updates(episodes, [live])).toEqual([]);
	});

	it('skips episodes without a YouTube url', () => {
		const episodes = [{ id: 'show-1', youtube_url: null, duration_seconds: null }];
		expect(get_episode_duration_updates(episodes, [episode_video])).toEqual([]);
	});
});
