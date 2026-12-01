<script lang="ts">
	import Icon from './Icon.svelte';
	interface Props {
		show: { title: string; spotify_id: string | null; youtube_url?: string | null };
	}

	let { show }: Props = $props();
</script>

<a
	class="icon"
	target="_blank"
	title="Watch or Listen on Spotify"
	aria-label="Spotify"
	href={show.spotify_id
		? `https://open.spotify.com/episode/${show.spotify_id}`
		: `https://open.spotify.com/search/${encodeURIComponent(`syntax.fm ${show.title}`)}/episodes`}
>
	<Icon name="spotify" />
</a>
{#if show.youtube_url}
	<a
		class="icon"
		target="_blank"
		rel="external"
		title="Watch on Youtube"
		aria-label="Youtube"
		style:--c-fg="#F61C0D"
		href={show.youtube_url}
	>
		<Icon name="youtube" />
	</a>
{/if}
<a
	class="icon"
	title="Listen on Apple Podcasts"
	aria-label="Apple Podcasts"
	target="_blank"
	href="https://podcasts.apple.com/ca/podcast/syntax-tasty-web-development-treats/id1253186678"
>
	<Icon name="apple-podcasts" />
</a>

<style lang="postcss">
	a {
		color: var(--c-white);
		display: block;

		&::after {
			content: none;
		}

		:global(svg) {
			display: block;
		}
	}
</style>
