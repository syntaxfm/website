<script lang="ts">
	import TableOfContents from '#lib/transcript/TableOfContents.svelte';
	import { chapters_as_topics } from '#lib/videos/video_description.ts';

	let { data } = $props();
	let { paragraphs, chapters } = $derived(data.video.description);
	let topics = $derived(chapters_as_topics(chapters));
</script>

<div class="stack">
	{#each paragraphs as paragraph, index (index)}
		<p>{paragraph}</p>
	{/each}

	{#if topics.length > 0}
		<TableOfContents {topics} links_to="TIME" />
	{/if}
</div>
