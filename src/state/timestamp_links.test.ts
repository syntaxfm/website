import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PlayerShow, PlayerVideo } from './player_utils';

const { metrics_count } = vi.hoisted(() => ({ metrics_count: vi.fn() }));

vi.mock('@sentry/sveltekit', () => ({ metrics: { count: metrics_count } }));
vi.mock('$utilities/media/load_media_session', () => ({ load_media_session: vi.fn() }));
vi.mock('$state/player_offline', () => ({
	get_device_audio_url: async () => null,
	is_on_limited_data: () => false,
	keep_audio_on_device: async () => undefined
}));
vi.mock('$state/player_utils', () => ({
	STORE_NAME: 'player_state',
	// Never settles, so the fire-and-forget IndexedDB save stays out of the way.
	open_db: () => new Promise(() => {}),
	load_state_from_indexed_db: async () => null
}));

import { player } from './player';
import { play_clicked_timestamp } from './timestamp_links';

// Stands in for the clicked DOM element, inside a link with this href (or no link)
class TestElement {
	constructor(private readonly href: string | null) {}
	closest(selector: string) {
		const contains = /^a\[href\*='(.+)'\]$/.exec(selector);
		const is_match = contains !== null && this.href?.includes(contains[1]);
		return is_match ? { getAttribute: () => this.href } : null;
	}
}

async function click(item: PlayerShow | PlayerVideo, href: string | null) {
	const event = new Event('click', { cancelable: true });
	Object.defineProperty(event, 'target', { value: new TestElement(href) });
	await play_clicked_timestamp(event, item);
	return event;
}

const page_show: PlayerShow = {
	number: 1012,
	title: 'Episode 1012',
	slug: 'episode-1012',
	url: 'https://example.com/1012.mp3'
};

const page_video: PlayerVideo = {
	kind: 'VIDEO',
	title: 'A video',
	slug: 'a-video',
	youtube_url: 'https://www.youtube.com/watch?v=abcdefghijk'
};

// What play_timestamp does with the time (seek, resume, start, video or audio) is covered in player.test.ts
describe('timestamp link click', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
		metrics_count.mockReset();
		vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined });
		vi.stubGlobal('Element', TestElement);
		player.reset();
	});

	it.each([
		['#t=00:44', 44, page_show],
		['#t=01:02:03', 3723, page_show],
		['#t=0:44', 44, page_video]
	])('plays from %s', async (href, seconds, item) => {
		const play_timestamp = vi.spyOn(player, 'play_timestamp').mockResolvedValue(undefined);

		const event = await click(item, href);

		expect(event.defaultPrevented).toBe(true);
		expect(play_timestamp).toHaveBeenCalledWith(item, seconds);
	});

	it.each(['/show/1012/episode-1012', '#t-44', null])('ignores a click on %s', async (href) => {
		const play_timestamp = vi.spyOn(player, 'play_timestamp');

		const event = await click(page_show, href);

		expect(event.defaultPrevented).toBe(false);
		expect(play_timestamp).not.toHaveBeenCalled();
	});
});
