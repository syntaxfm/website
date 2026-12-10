<script lang="ts">
	// The site's only head tags for search and sharing, rendered once by the (site) layout. A page
	// sets its own through `meta` in its load (App.PageData), never with a second copy of these tags.
	import { page } from '$app/state';
	import { PODCAST_FEED_URL, SITE_DESCRIPTION } from '$const';
	import { clip_description } from '#lib/seo/description.ts';

	const DEFAULT_TITLE = 'Syntax - Web Development, Coding & AI Engineering Podcast';

	let error_title = $derived(page.status === 404 ? 'Page not found' : 'Something went wrong');

	// Field by field, so a page without a description keeps the site's
	let meta = $derived.by(() => {
		const title = page.error ? error_title : page.data.meta?.title || DEFAULT_TITLE;
		return {
			title,
			description: clip_description(page.data.meta?.description || SITE_DESCRIPTION),
			// A page's address without its query is its canonical, unless the page says otherwise
			// (an episode reached by a wrong slug, a numbered page of a list). Error pages have none.
			canonical: page.error
				? undefined
				: page.data.meta?.canonical || `${page.url.origin}${page.url.pathname}`,
			published: page.data.meta?.published,
			modified: page.data.meta?.modified,
			noindex: page.data.meta?.noindex,
			// Drawn from this page's title, which og_image.ts reads from og:image:alt below. Error
			// pages have none.
			image:
				page.data.meta?.image ||
				(page.error
					? undefined
					: `${page.url.origin}/og/page.jpg?path=${encodeURIComponent(page.url.pathname)}`)
		};
	});

	function generateTitle(title: string) {
		if (title.toLowerCase().includes('syntax')) return title;
		return `${title} - Syntax`;
	}
</script>

<svelte:head>
	<title>{generateTitle(meta.title)}</title>
	<link
		rel="alternate"
		type="application/rss+xml"
		href={PODCAST_FEED_URL}
		title="Syntax RSS Feed"
	/>
	{#if meta.image}
		<meta name="image" property="og:image" content={meta.image} />
		<meta name="twitter:image" content={meta.image} />
	{/if}
	<meta property="og:image:alt" content={meta.title} />
	<meta name="theme-color" content="#000000" />
	{#if meta.noindex}
		<meta name="robots" content="noindex" />
	{:else if meta.canonical}
		<link rel="canonical" href={meta.canonical} />
		<!-- Full-size pictures and full-length quotes in search results and AI answers -->
		<meta name="robots" content="max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
	{/if}
	<!-- OG -->
	<meta property="og:site_name" content="Syntax" />
	<meta property="og:locale" content="en_US" />
	{#if meta.published}
		<meta property="og:type" content="article" />
		<meta property="article:published_time" content={meta.published} />
		{#if meta.modified}
			<meta property="article:modified_time" content={meta.modified} />
		{/if}
	{:else}
		<meta property="og:type" content="website" />
	{/if}
	<meta property="og:title" content={generateTitle(meta.title)} />
	<meta property="og:description" content={meta.description} />
	{#if meta.canonical}
		<meta property="og:url" content={meta.canonical} />
	{/if}
	<meta name="description" content={meta.description} />
	<!-- Twitter -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={generateTitle(meta.title)} />
	<meta name="twitter:site" content="@syntaxfm" />
	<meta name="twitter:description" content={meta.description} />
</svelte:head>
