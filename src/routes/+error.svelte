<script module lang="ts">
	// The browser's page load is counted at most once; every later 404 comes through afterNavigate
	let has_seen_page_load = false;
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import {
		MISSING_PAGE_EVENT,
		MISSING_PAGE_FROM_PROP,
		referrer_label,
		track_plausible_event
	} from '#lib/utils/plausible.ts';
	import Layout from './(site)/+layout.svelte';

	// Count each 404 in Plausible with where the visitor came from
	function track_missing_page(from: string): void {
		if (page.status !== 404) return;
		track_plausible_event(MISSING_PAGE_EVENT, { [MISSING_PAGE_FROM_PROP]: from });
	}

	// A page load straight onto a 404: from the referrer. afterNavigate doesn't run for it here, and
	// a click also mounts this page, so only the address the browser itself loaded counts.
	onMount(() => {
		if (has_seen_page_load) return;
		has_seen_page_load = true;
		const [page_load] = performance.getEntriesByType('navigation');
		if (!page_load || new URL(page_load.name).pathname !== location.pathname) return;
		track_missing_page(referrer_label(document.referrer, location.origin));
	});

	// A click on this site: from the page before
	afterNavigate(({ from }) => {
		if (from) track_missing_page(from.url.pathname);
	});
</script>

<!-- Manually render (site) layout around error -->
<Layout>
	<div>
		<h1 class="h2">Oopsie-daisy</h1>
		{#if page?.error?.message}
			<p class="error">{page.error.message}</p>
		{:else}
			<p class="error">Something went wrong. Don't worry, we use Sentry!</p>
		{/if}
	</div>
</Layout>

<style>
	.error {
		color: var(--c-red);
	}
</style>
