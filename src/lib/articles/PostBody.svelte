<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import type { Path } from '$app/types';
	import Tabs from '#lib/Tabs.svelte';
	import SwaggyNewsletterForm from '#lib/newsletter/SwaggyNewsletterForm.svelte';
	import MostPopularThisWeek from '#lib/sidebar/MostPopularThisWeek.svelte';
	import RelatedContent from '#lib/sidebar/RelatedContent.svelte';
	import TrendingTopics from '#lib/sidebar/TrendingTopics.svelte';

	// An episode's or video's body: its main tab and its transcript tab, beside the sidebar
	interface Props {
		// The main tab's page. The transcript's is /transcript under it.
		path: Path;
		// What the main tab is called
		main_label: string;
		has_transcript?: boolean;
		content_id?: string | null;
		children: Snippet;
	}

	let { path, main_label, has_transcript = true, content_id, children }: Props = $props();

	let is_transcript = $derived(page.url.pathname.endsWith('/transcript'));
</script>

<div class="layout-sidebar">
	<section>
		{#if has_transcript || is_transcript}
			<Tabs>
				<a data-sveltekit-reset="false" class:active={!is_transcript} href={resolve(path)}
					>{main_label}</a
				>
				<a
					data-sveltekit-reset="false"
					class:active={is_transcript}
					href={resolve(`${path}/transcript` as Path)}>Transcript</a
				>
			</Tabs>
		{/if}

		{@render children()}
	</section>
	<aside class="stack">
		{#if content_id}
			<RelatedContent {content_id} />
		{/if}
		<SwaggyNewsletterForm />
		<MostPopularThisWeek />
		<TrendingTopics />
	</aside>
</div>

<style>
	.layout-sidebar {
		margin-top: 2rem;
	}
</style>
