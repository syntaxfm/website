import { dev } from '$app/env';
import { get_player_show_for_video } from '$server/shows/shows_queries';
import { get_player_video } from '$server/video/player_video';
import { get_youtube_hero_video, type YouTubeHeroVideo } from '$server/video/youtube_hero';
import type { PlayerItem } from '$state/player_utils';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	let hero_video: YouTubeHeroVideo | null = null;
	// The episode or site video the hero's video is, so it plays in the site's player. A live
	// stream isn't either yet.
	let hero_show: PlayerItem | null = null;

	try {
		// Global fetch, not the load's: the edge cache refreshes YouTube in the background after
		// this load has returned, and SvelteKit warns when a load's fetch is used that late.
		hero_video = await get_youtube_hero_video();
		if (hero_video && !hero_video.is_live) {
			const [show, video] = await Promise.all([
				get_player_show_for_video(hero_video.id),
				get_player_video(hero_video.id)
			]);
			hero_show = show ?? video;
		}
	} catch (error) {
		console.error("Unable to load the video for Home's hero", error);
	}

	return {
		debug_live_stream: dev && url.searchParams.get('debug_live_stream') === '1',
		hero_video,
		hero_show,
		meta: {
			// canonical tells google to use `syntax.fm`, and not syntax.fm?ref=someBlog
			canonical: `${url.protocol}//${url.host}`
		}
	};
};
