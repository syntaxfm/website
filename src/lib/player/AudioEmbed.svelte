<script lang="ts">
	import Icon from '#lib/Icon.svelte';
	import ListenLinks from '#lib/ListenLinks.svelte';
	import ShareButton from '#lib/share/HairButton.svelte';
	import { player } from '$state/player';
	import { get_media_name, is_same_media, type PlayerShow } from '$state/player_utils';
	import { get_start_seconds } from '$utilities/time_param_to_seconds';

	interface Props {
		show: PlayerShow & { spotify_id: string | null };
	}

	let { show }: Props = $props();

	// An episode without a video plays from here. The player bar has the rest of the controls.
	let is_current = $derived(is_same_media($player.current_show, show));
	let is_playing = $derived(is_current && $player.status === 'PLAYING');
	let label = $derived(`${is_playing ? 'Pause' : 'Play'} ${get_media_name(show)}`);

	function toggle() {
		if (is_playing) {
			player.pause();
		} else if (is_current && !$player.initial_load) {
			player.play();
		} else {
			// A shared ?t= link starts there, otherwise where this visitor left off
			void player.start_show(show, get_start_seconds(location.href) ?? undefined);
		}
	}

	// The waveform on audio-only cards (no_thumb.png): each bar's height, out of 124
	const BARS = [
		24, 52, 82, 124, 80, 10, 10, 42, 14, 16, 60, 100, 124, 100, 40, 8, 8, 46, 116, 50, 10, 38, 82,
		32
	];
	const BAR_GAP = 18;
	const WAVE_HEIGHT = 132;
	const wave_width = BARS.length * BAR_GAP;
	const wave_path = BARS.map(
		(height, index) => `M${index * BAR_GAP + BAR_GAP / 2} ${(WAVE_HEIGHT - height) / 2}v${height}`
	).join('');
</script>

<div class="audio-embed" data-testid="audio-embed">
	<button type="button" onclick={toggle} aria-label={label} title={label}>
		<svg class="wave" viewBox="0 0 {wave_width} {WAVE_HEIGHT}" aria-hidden="true">
			<path d={wave_path} />
		</svg>
		<span class="play">
			<Icon name={is_playing ? 'pause' : 'play'} width={96} height={96} aria_hidden={true} />
		</span>
	</button>
	<div class="actions">
		<ListenLinks {show} />
		<ShareButton {show} />
		<a
			href={show.url}
			download="Syntax #{show.number} - {show.title}"
			title="Download"
			aria-label="Download {get_media_name(show)}"><Icon name="download" /></a
		>
	</div>
</div>

<style>
	.audio-embed {
		overflow: hidden;
		border-radius: var(--embed-radius, var(--br-medium));
		background: var(--c-black);
		color: var(--c-white);
	}

	button {
		position: relative;
		display: grid;
		place-items: center;
		width: 100%;
		min-height: 180px;
		padding: var(--pad-large);
		border: 0;
		border-radius: 0;
		background: var(--c-primary) var(--texture-speckle);
		background-size: auto, var(--texture-speckle-size);
		cursor: pointer;

		& > * {
			grid-area: 1 / 1;
		}
	}

	.wave {
		width: min(100%, 560px);
		height: auto;

		path {
			stroke: var(--c-black);
			stroke-width: 8;
			stroke-linecap: round;
		}
	}

	.play {
		display: grid;
		color: var(--c-white);
		filter: drop-shadow(0 4px 4px var(--c-black-5));
		transition: scale 0.15s ease-out;
	}

	button:is(:hover, :focus-visible) .play {
		scale: 1.08;
	}

	.actions {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: var(--pad-large);
		padding: var(--pad-medium) var(--pad-large);

		a {
			display: grid;
			color: inherit;
		}

		a::after {
			content: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.play {
			transition: none;
		}
	}
</style>
