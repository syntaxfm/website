<script lang="ts">
	import HostsAndGuests from '#lib/HostsAndGuests.svelte';
	import ShareWindow from '#lib/share/ShareWindow.svelte';
	import PageTitle from '../layout/PageTitle.svelte';
	import AudioEmbed from '#lib/player/AudioEmbed.svelte';
	import YoutubeEmbed from '#lib/videos/YoutubeEmbed.svelte';
	import VideoBezel from '#lib/videos/VideoBezel.svelte';
	import { get_id_from_url } from '#lib/videos/utils.ts';
	import { get_show_label } from '#lib/shows/show_label.ts';
	import get_show_path from '$utilities/slug';
	import PostBody from './PostBody.svelte';

	let { show, children } = $props();
	let has_youtube = $derived(Boolean(get_id_from_url(show.youtube_url)));
	let tags = $derived(
		show.meta?.tags?.map((content_tag: { tag: { name: string; slug: string | null } }) => ({
			name: content_tag.tag.name,
			slug: content_tag.tag.slug
		})) || []
	);
</script>

<VideoBezel>
	{#if has_youtube}
		<YoutubeEmbed {show} />
	{:else}
		<AudioEmbed {show} />
	{/if}
</VideoBezel>

<PageTitle
	title={show.title}
	{tags}
	type="NORMAL"
	date={new Date(show.date).toISOString()}
	show_name={get_show_label(show)}
	youtube_url={show.youtube_url}
/>

<div>
	<HostsAndGuests hosts={show.hosts} guests={show.guests} />
</div>

<PostBody
	path={get_show_path(show)}
	main_label="Show Notes"
	has_transcript={Boolean(show.transcript)}
	content_id={show.content_id}
>
	{@render children()}
</PostBody>

<ShareWindow {show} />
