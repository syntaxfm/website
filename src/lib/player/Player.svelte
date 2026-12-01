<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import { browser } from '$app/env';
	import { player } from '$state/player';
	import { player_window_status } from '$state/player_window_status';
	import { youtube_player } from '$state/youtube_player';
	import AlbumArt from './AlbumArt.svelte';
	import { resolve } from '$app/paths';
	import {
		is_player_video,
		get_media_name,
		get_media_path,
		get_media_title
	} from '$state/player_utils';
	import { page_idle } from '$utilities/page_idle';
	import Icon from '../Icon.svelte';
	import ShareButton from '../share/HairButton.svelte';
	import { get_latest_podcast } from '#lib/shows/shows.remote.ts';
	import { get_id_from_url } from '#lib/videos/utils.ts';
	import { enter_fullscreen, open_show_page } from '#lib/videos/video_actions.ts';

	// The server renders the bar holding the latest episode, so it's on the page from the first paint.
	// The browser then loads what this visitor was last playing (IndexedDB), often the same episode.
	const latest_show = await get_latest_podcast();
	let is_restoring = $state(true);
	if (browser) {
		void player
			.initialize(latest_show ?? undefined)
			.finally(() => (is_restoring = false))
			// The audio's start is read once the page is done, so it never competes with the page
			.then(page_idle)
			.then(player.warm_audio);
	}

	let current_show = $derived($player.current_show ?? (is_restoring ? latest_show : null));
	let is_playing = $derived($player.status === 'PLAYING');
	let mix_max_verb = $derived($player_window_status === 'MINI' ? 'Maximize' : 'Minimize');
	// An episode with a video can switch between the two. A video that isn't an episode has no audio.
	let current_episode = $derived(
		current_show && !is_player_video(current_show) ? current_show : null
	);
	let has_video = $derived(Boolean(get_id_from_url(current_episode?.youtube_url)));
	// Episodes with a video play it unless the visitor chose audio, which only the browser knows
	let is_video = $derived(is_restoring ? has_video : $player.media_kind === 'VIDEO');
	let media_kind_label = $derived(is_video ? 'Switch to Audio' : 'Switch to Video');
	let player_height = $state(0);
	// The title stops short of the window controls, which sit over the top right of the player
	let window_controls_width = $state(0);
	// Only takes up room in the bar while the video is docked
	let has_video_dock = $derived(
		$youtube_player.status !== 'IDLE' &&
			($youtube_player.target === 'DOCK' || !$youtube_player.slot_el) &&
			$player_window_status === 'ACTIVE'
	);
	let dock_el: HTMLDivElement | null = $state(null);
	// Same breakpoint as the stacked bar's styles below. On small screens the dock sits beside the
	// play buttons, otherwise at the start of the bar.
	const stacked_video_bar = new MediaQuery('(max-width: 809px)');
	let is_stacked_video_bar = $derived(has_video_dock && stacked_video_bar.current);

	// Keeps the page aware of the bar's height. It's measured, so there's no event to hang this on.
	$effect(() => {
		document.documentElement.style.setProperty('--player-height', `${player_height}px`);
		// Episode slots behind the bar count as out of view, so the video docks
		youtube_player.set_bottom_inset($player_window_status === 'HIDDEN' ? 0 : player_height);
	});

	// The global YouTube player is positioned over this while docked
	function capture_dock(element: HTMLDivElement): () => void {
		dock_el = element;
		const unregister = youtube_player.register_dock(element);
		return () => {
			unregister();
			if (dock_el === element) dock_el = null;
		};
	}

	function capture_media_controller(element: HTMLElement): () => void {
		$player.media_controller = element as HTMLAudioElement;

		return () => {
			if ($player.media_controller === element) $player.media_controller = null;
		};
	}

	function capture_audio(element: HTMLAudioElement): () => void {
		$player.audio = element;

		return () => {
			if ($player.audio === element) $player.audio = null;
		};
	}

	function save_if_hidden() {
		if (document.visibilityState === 'hidden') player.save_now();
	}
</script>

<!-- Positions are only saved every few seconds while playing, so save when the tab closes or goes to the background -->
<svelte:window onpagehide={player.save_now} />
<svelte:document onvisibilitychange={save_if_hidden} />

<section
	class="player {$player_window_status} {$player.status}"
	bind:offsetHeight={player_height}
	style:--window-controls-width="{window_controls_width}px"
>
	<div class="window-controls" bind:offsetWidth={window_controls_width}>
		{#if has_video}
			<button
				onclick={() => player.set_media_kind(is_video ? 'AUDIO' : 'VIDEO')}
				aria-label={media_kind_label}
				title={media_kind_label}><Icon name={is_video ? 'headphones' : 'video'} /></button
			>
		{/if}
		{#if current_episode}<ShareButton show={current_episode} />{/if}
		<button
			class="minimize"
			onclick={player.toggle_minimize}
			aria-label={`${mix_max_verb} Player`}
			title={`${mix_max_verb} Player`}><Icon name="down" /></button
		>
		<button class="close" onclick={player.close} aria-label="Close Player" title="Close Player"
			><Icon name="close" /></button
		>
	</div>

	<div class="player-container" class:has-video-dock={has_video_dock}>
		{#if $player_window_status === 'ACTIVE'}
			<AlbumArt />
		{/if}

		{#if has_video_dock && !is_stacked_video_bar}
			<div class="video-dock" {@attach capture_dock}></div>
		{/if}

		<div class="player-content stack" style:--stack-gap="0.5rem">
			{#if current_show}
				{#if $player_window_status === 'MINI'}
					<button
						class="mini-play"
						onclick={is_playing ? player.pause : player.play}
						aria-label={`${is_playing ? 'Pause' : 'Play'} ${get_media_name(current_show)}`}
						><Icon name={is_playing ? 'pause' : 'play'} width={24} height={24} /></button
					>
				{/if}
				<p>
					<a id="player_show_title" href={resolve(get_media_path(current_show))}
						>{get_media_title(current_show)}</a
					>
				</p>
			{/if}
			<media-controller
				{@attach capture_media_controller}
				audio
				nohotkeys
				style="

--media-range-track-height: 5px; --media-range-thumb-height: 15px; --media-range-thumb-border-radius: 0;	--media-range-track-border-radius: 5px; --media-range-bar-color: var(--c-primary);--media-background-color: transparent; --media-control-background: transparent;

 width: 100%;

 --media-font-family: var(--ff-body); --media-control-hover-background: transparent; "
			>
				<audio
					{@attach capture_audio}
					ontimeupdate={player.ontimeupdate}
					onplay={player.onplay}
					ondurationchange={player.ondurationchange}
					onended={player.onended}
					onpause={player.onpause}
					onseeking={player.onseeking}
					slot="media"
					preload="none"
					crossorigin="anonymous"
				></audio>
				{#if $player_window_status === 'ACTIVE'}
					<media-control-bar class="media-bar">
						<div class="media-top">
							{#if is_stacked_video_bar}
								<!-- Too small for the video's own buttons, they go below the play buttons instead -->
								<div class="video-dock" data-actions="external" {@attach capture_dock}></div>
							{/if}
							<div class="media-controls">
								<media-seek-backward-button>
									<span slot="icon">
										<Icon name="rewind" />
									</span>
								</media-seek-backward-button>
								<media-play-button>
									<span slot="play">
										<Icon name="play" width={34} height={34} />
									</span>
									<span slot="pause">
										<Icon name="pause" width={34} height={34} />
									</span>
								</media-play-button>
								<media-seek-forward-button>
									<span slot="icon">
										<Icon name="forwards" />
									</span>
								</media-seek-forward-button>
							</div>
						</div>
						<!-- The stacked bar has its rate button on the seek bar's row, the other is hidden with CSS -->
						<div class="media-range">
							<media-time-display></media-time-display>
							<div class="media-range-bookmarks">
								<media-time-range
									style:--media-range-bar-color="var(--c-white)"
									style:--media-range-thumb-background="var(--c-primary)"
								></media-time-range>
							</div>
							<media-duration-display></media-duration-display>
							<media-playback-rate-button class="docked-rate" aria-hidden={!is_stacked_video_bar}
							></media-playback-rate-button>
						</div>
						<div class="media-sound">
							<media-playback-rate-button aria-hidden={is_stacked_video_bar}
							></media-playback-rate-button>
							<media-mute-button></media-mute-button>
							<media-volume-range></media-volume-range>
						</div>
						{#if is_stacked_video_bar && $player.current_show}
							<!-- The docked video is too small for its own buttons -->
							<div class="video-actions">
								<button
									onclick={open_show_page}
									aria-label={`Watch ${get_media_name($player.current_show)} on its page`}
									title="Watch on its page"><Icon name="undock" /></button
								>
								<button
									onclick={enter_fullscreen}
									aria-label="Full screen video"
									title="Full screen"><Icon name="fullscreen" /></button
								>
							</div>
						{/if}
					</media-control-bar>
				{/if}
			</media-controller>
		</div>
	</div>
</section>

<style lang="postcss">
	/* On phones the seek bar has its own row, over the buttons in the middle. Phones have volume buttons
	   of their own (and iPhones ignore a page's), so there it's left out. */
	.media-bar {
		display: grid;
		grid-template:
			'range range range' auto
			'sound controls .' auto
			/ 1fr auto 1fr;
		width: 100%;
		height: 100%;
		align-items: center;
		gap: 4px 12px;

		@container (min-width: 650px) {
			grid-template: 'controls range sound' 1fr / auto 1fr auto;
			gap: 20px;
		}
	}

	media-controller {
		flex-grow: 1;
		min-width: 0;
		max-width: 100%;
	}

	.media-range {
		grid-area: range;
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 10px;
		min-width: 0;
	}

	.media-controls {
		grid-area: controls;
		display: flex;
		align-items: center;

		@container (min-width: 650px) {
			gap: 16px;
		}
	}

	.media-sound {
		grid-area: sound;
		display: flex;
		align-items: center;
	}

	/* Big enough to tap */
	@container (max-width: 649px) {
		media-seek-backward-button,
		media-seek-forward-button {
			padding: 14px;
		}

		media-play-button {
			padding: 6px;
		}

		media-mute-button,
		media-volume-range {
			display: none;
		}
	}

	/* Only lays anything out on small screens with the video docked, the video sits beside the controls */
	.media-top {
		display: contents;
	}

	/* The bar is served with the page, but media-chrome's elements are empty until its script runs.
	   These keep the bar the same size before and after: its controls are 24px tall, and the play
	   button would otherwise show both of its icons. */
	.media-range,
	.media-sound {
		min-height: 24px;
	}

	media-play-button:not(:defined) [slot='pause'] {
		display: none;
	}

	.window-controls {
		position: absolute;
		top: 0;
		right: 0;
		display: flex;
		padding: 5px 10px;
		background-color: var(--player-bg, var(--c-black));

		:global(button) {
			padding: 10px;
		}
	}

	media-time-range {
		width: 100%;
	}

	/* One line, cut off before the window controls at the top right */
	p {
		margin-top: 0;
		padding-right: var(--window-controls-width);
		font-size: var(--fs-3);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	a {
		text-decoration: none;
		color: var(--c-white);
	}

	.minimize :global(svg) {
		transition: 0.3s ease rotate;
	}

	.player-container {
		padding: 10px 20px;
		width: 100%;
		min-width: 0;
		max-width: 100%;
		display: flex;
		align-items: center;
		gap: 25px;

		&.has-video-dock {
			@media (width < 810px) {
				display: grid;
				grid-template-columns: minmax(0, 1fr);
				grid-template-areas:
					'title'
					'controls';
				gap: 10px;
				padding: 10px;

				/* The video takes the album art's place */
				> :global(.art-wrapper) {
					display: none;
				}

				.player-content {
					display: contents;
				}

				.player-content > p {
					grid-area: title;
					margin: 0;
				}

				media-controller {
					grid-area: controls;
					display: block;
					width: 100%;
					min-width: 0;
				}

				/* The video beside its buttons, over the seek bar */
				.media-bar {
					grid-template:
						'video controls actions' auto
						'range range range' auto
						/ auto 1fr auto;
					gap: 6px 8px;
				}

				.video-dock {
					grid-area: video;
					width: clamp(96px, 30vw, 200px);
				}

				.media-controls {
					justify-self: center;
				}

				.video-actions {
					grid-area: actions;
					display: flex;

					button {
						display: grid;
						place-items: center;
						padding: 10px;
					}
				}

				.docked-rate {
					display: inline-flex;
				}

				.media-sound {
					display: none;
				}

				/* The phone's row holds five buttons beside the video */
				@media (width < 400px) {
					media-seek-backward-button,
					media-seek-forward-button,
					.video-actions button {
						padding: 8px;
					}
				}
			}
		}
	}

	.player-content {
		flex-grow: 1;
		min-width: 0;
	}

	.docked-rate {
		display: none;
	}

	.video-dock {
		flex-shrink: 0;
		align-self: center;
		width: 200px;
		aspect-ratio: 16 / 9;
		border-radius: var(--br-medium);
		background: var(--c-black);
	}

	.player {
		--player-bg: var(--c-black);

		/* Measured and set inline, the title on small screens stops short of the window controls */
		--window-controls-width: 0px;

		container: player / inline-size;
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		width: auto;
		max-width: min(100%, 100vi);
		overflow: hidden;
		color: var(--c-white);
		background-color: var(--player-bg, var(--c-black));
		background-image: var(--c-bg-grit-dark);
		background-size: 400px;
		box-shadow: 0 -5px 10px 0 oklch(from var(--c-black) l c h / 0.4);
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;

		--media-control-padding: 0;

		translate: 0 100% 0;
		transition: 0.2s ease translate;
		z-index: 10;

		&[class~='ACTIVE'] {
			translate: 0 0 0;
		}

		&[class~='MINI'] {
			translate: 0 0 0;

			media-controller {
				overflow: hidden;
				height: 0;
				position: absolute;
			}

			.minimize {
				:global(svg) {
					rotate: 180deg;
				}
			}

			/* One row: play, the title, and the window controls at its end */
			.player-container {
				padding: 6px 10px;
			}

			.player-content {
				display: flex;
				flex-direction: row;
				align-items: center;
				gap: 4px;
			}

			.window-controls {
				inset-block: 0;
				align-items: center;

				/* A phone's one row keeps its width for the title */
				@container (max-width: 649px) {
					:global(button:not(.minimize, .close)) {
						display: none;
					}
				}
			}

			p {
				flex: 1;
				min-width: 0;
				margin: 0;
			}
		}
	}

	.media-range-bookmarks {
		position: relative;
		width: 100%;
	}

	media-duration-display,
	media-time-display {
		padding: 0;
		font-size: var(--fs-2);
	}

	media-time-display,
	media-time-range {
		padding: 0;
	}

	/* The bar is always black, so its buttons take its white text rather than the theme's foreground */
	button {
		background: transparent;
		color: inherit;
		padding: 0;
	}

	.mini-play {
		display: grid;
		flex-shrink: 0;
		place-items: center;
		width: 44px;
		height: 44px;
	}

	media-seek-backward-button,
	media-play-button,
	media-seek-forward-button {
		line-height: 0;
	}
</style>
