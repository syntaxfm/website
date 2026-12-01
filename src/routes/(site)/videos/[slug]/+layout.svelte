<script lang="ts">
	import { page } from '$app/state';
	import PostBody from '#lib/articles/PostBody.svelte';
	import PageTitle from '#lib/layout/PageTitle.svelte';
	import { VIDEO_LABEL } from '#lib/shows/show_label.ts';
	import { breadcrumb_schema, to_json_ld, video_object_schema } from '#lib/seo/structured_data.ts';
	import VideoBezel from '#lib/videos/VideoBezel.svelte';
	import YoutubeEmbed from '#lib/videos/YoutubeEmbed.svelte';
	import { get_media_path } from '$state/player_utils';
	import { play_clicked_timestamp } from '$state/timestamp_links';

	let { data, children } = $props();
	let { video, player_video } = $derived(data);

	let schema_json = $derived(
		to_json_ld(
			video_object_schema(
				{
					youtube_id: video.youtube_id,
					slug: video.slug,
					title: video.title,
					description: data.summary,
					thumbnail: video.thumbnail,
					published_at: video.published_at,
					duration: data.duration,
					view_count: video.view_count,
					tags: video.tags
				},
				page.url.origin
			),
			breadcrumb_schema(
				[
					{ name: 'Episodes and videos', path: '/videos' },
					{ name: video.title, path: get_media_path(player_video) },
					...(page.url.pathname.endsWith('/transcript')
						? [{ name: 'Transcript', path: `${get_media_path(player_video)}/transcript` }]
						: [])
				],
				page.url.origin
			)
		)
	);
</script>

<svelte:document onclickcapture={(event) => play_clicked_timestamp(event, player_video)} />

<svelte:head>
	<svelte:element this={"script"} type="application/ld+json">{schema_json}</svelte:element>
</svelte:head>

<VideoBezel><YoutubeEmbed show={player_video} /></VideoBezel>

<PageTitle
	title={video.title}
	tags={video.tags}
	type="NORMAL"
	date={new Date(video.published_at).toISOString()}
	show_name={VIDEO_LABEL}
	youtube_url={player_video.youtube_url}
/>

<PostBody
	path={get_media_path(player_video)}
	main_label="Description"
	has_transcript={video.has_transcript}
	content_id={video.content_id}
>
	{@render children()}
</PostBody>
