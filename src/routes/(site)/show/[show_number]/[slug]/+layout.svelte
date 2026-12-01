<script lang="ts">
	import { page } from '$app/state';
	import { play_clicked_timestamp } from '$state/timestamp_links';
	import PodcastPost from '#lib/articles/PodcastPost.svelte';
	import {
		breadcrumb_schema,
		podcast_episode_schema,
		to_json_ld
	} from '#lib/seo/structured_data.ts';
	import get_show_path from '$utilities/slug';

	let { data, children } = $props();
	let { show } = $derived(data);

	let show_schema_json = $derived.by(() => {
		const path = get_show_path(show);
		const is_transcript = page.url.pathname.endsWith('/transcript');
		return to_json_ld(
			podcast_episode_schema(show, data.summary, page.url.origin),
			breadcrumb_schema(
				[
					{ name: 'Episodes and videos', path: '/videos' },
					{ name: show.title, path },
					...(is_transcript ? [{ name: 'Transcript', path: `${path}/transcript` }] : [])
				],
				page.url.origin
			)
		);
	});
</script>

<svelte:document onclickcapture={(event) => play_clicked_timestamp(event, show)} />

<svelte:head>
	<svelte:element this={"script"} type="application/ld+json">{show_schema_json}</svelte:element>
</svelte:head>

<PodcastPost {show}>
	{@render children()}
</PodcastPost>
