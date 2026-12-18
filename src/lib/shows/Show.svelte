<script lang="ts">
	import Dot from '#lib/utilities/Dot.svelte';
	import { resolve } from '$app/paths';
	import type { Path } from '$app/types';
	import { get_media_path, is_player_video, type PlayerVideo } from '$state/player_utils';
	import get_show_path from '$utilities/slug';
	import ShowThumbnail from './ShowThumbnail.svelte';

	interface Props {
		// An episode, or a video that isn't one. `show` is the label: Syntax Podcast, Syntax Video
		show:
			| {
					title: string;
					date: Date | string;
					show: string;
					thumbnail?: string | null;
					youtube_url?: string | null;
					url?: string | null;
					number: number;
					slug: string;
					duration_seconds?: number | null;
			  }
			| (PlayerVideo & {
					date: Date | string;
					show: string;
					duration_seconds?: number | null;
					thumbnail?: string | null;
			  });
		type: 'grid' | 'list';
		href?: string;
		onselect?: () => void;
		data_has_node?: boolean;
		preload_data?: boolean;
	}

	// One column on phones, two from 660px, three from 966px, capped by the 1200px site column
	const GRID_THUMBNAIL_SIZES =
		'(min-width: 1264px) 380px, (min-width: 966px) 30vw, (min-width: 660px) 45vw, calc(100vw - 4rem)';

	let { show, type, href, onselect, data_has_node = false, preload_data = false }: Props = $props();
	let show_href = $derived(
		href || (is_player_video(show) ? get_media_path(show) : get_show_path(show))
	);
	let show_date = $derived(show.date instanceof Date ? show.date : new Date(show.date));
	let formatted_date = $derived(
		show_date.toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		})
	);
</script>

<a
	class="show-link"
	href={resolve(show_href as Path)}
	onclick={onselect}
	data-has-node={data_has_node ? true : undefined}
	data-sveltekit-preload-data={preload_data ? '' : undefined}
>
	<article
		class={[type === 'list' ? 'flex bg-shade-or-tint-light show-list-view' : 'show-grid-view']}
	>
		<ShowThumbnail
			show={show}
			class={type === 'list' ? 'br-small' : 'br-medium grid-thumbnail'}
			width={type === 'list' ? '135px' : '100%'}
			sizes={type === 'list' ? '135px' : GRID_THUMBNAIL_SIZES}
			is_video_slot={type === 'grid'}
			duration_seconds={show.duration_seconds}
		/>
		<div class={['stack', type === 'grid' && 'stack-reverse']} style:--stack-gap="0.5rem">
			<h3 class="fs-body fv-700-i">{show.title}</h3>
			<div class="flex">
				{#if type === 'list'}
					<p class="fs-caption">
						{formatted_date}
					</p>
				{/if}
				<Dot color="var(--c-primary)" />
				<p class="fs-caption">{show.show}</p>
				{#if !is_player_video(show)}
					<p class="fs-caption">{show.number}</p>
				{/if}
			</div>
		</div>
	</article>
</a>

<style>
	.show-list-view {
		border-radius: var(--br-medium);
		padding: 8px;
	}

	.show-link {
		color: inherit;
		display: block;
		text-decoration: none;
	}

	.show-grid-view :global(.grid-thumbnail) {
		margin-bottom: 0.5rem;
	}

	.flex {
		align-items: center;
	}
</style>
