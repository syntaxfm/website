<script lang="ts">
	import { page } from '$app/state';
	import { play_clicked_timestamp } from '$state/timestamp_links';
	import PodcastPost from '#lib/articles/PodcastPost.svelte';
	import { podcast_episode_schema, to_json_ld } from '#lib/seo/structured_data.ts';

	let { data, children } = $props();
	let { show } = $derived(data);

	let show_schema_json = $derived(to_json_ld(podcast_episode_schema(show, page.url.origin)));
</script>

<svelte:document onclickcapture={(event) => play_clicked_timestamp(event, show)} />

<svelte:head>
	<svelte:element this={"script"} type="application/ld+json">{show_schema_json}</svelte:element>
</svelte:head>

<PodcastPost {show}>
	{@render children()}
</PodcastPost>
