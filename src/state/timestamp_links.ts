import { tsToS } from '$utilities/format_time';
import { player } from './player';
import type { PlayerItem } from './player_utils';

/**
 * Timestamp links (`#t=mm:ss`) in an episode's notes or a video's chapters play it from that time.
 * Listen in the capture phase, to claim the click before SvelteKit's router treats it as hash
 * navigation.
 */
export async function play_clicked_timestamp(event: Event, item: PlayerItem): Promise<void> {
	if (!(event.target instanceof Element)) return;
	const href = event.target.closest(`a[href*='#t=']`)?.getAttribute('href');
	if (!href) return;
	event.preventDefault();
	// Show note timestamps are on the audio timeline, play_timestamp picks video or audio accordingly
	await player.play_timestamp(item, tsToS(href.replace('#t=', '')));
}
