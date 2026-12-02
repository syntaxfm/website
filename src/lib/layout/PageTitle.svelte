<script lang="ts">
	import { format, formatDistanceToNow } from 'date-fns';
	import Icon from '../Icon.svelte';
	import TagRow from '../tags/TagRow.svelte';
	import TornPaperText from './TornPaperText.svelte';

	const {
		type,
		title,
		tags = [],
		date = '',
		show_name = '',
		youtube_url = ''
	}: {
		type: 'SIMPLE' | 'CRAZY' | 'NORMAL';
		// ISO; shown as "3 days ago", with the exact date in the markup for agents and on hover
		date?: string;
		title: string;
		tags?: { name: string; slug: string | null }[];
		show_name?: string;
		youtube_url?: string;
	} = $props();
</script>

<header class="title-type-{type} stack">
	{#if youtube_url}
		<a class="youtube-cta" href={youtube_url} target="_blank" rel="noopener external">
			<Icon name="youtube" />
			<span><span class="link-text">View on YouTube</span> to comment and like!</span>
		</a>
	{/if}
	<p class="flex">
		{#if date}
			<time datetime={date} title={format(new Date(date), 'MMMM d, yyyy')}>
				{formatDistanceToNow(new Date(date), { addSuffix: true })}
			</time>
		{/if}
		<span class="primary"><Icon name="close" /></span>
		{show_name}
	</p>
	<h1 class="fv-700-i" style:--transition-name="show-title-{title}">
		<TornPaperText text={title} />
	</h1>
	<TagRow {tags} />
</header>

<style lang="postcss">
	header[class~='title-type-NORMAL'] h1 {
		width: fit-content;
		max-width: 100%;
		line-height: 1.75;

		/* Small enough on a phone that a long word ("JavaScript's") fits whole: words never get
		   hyphens, and break only if one is still wider than the screen */
		@media (--below-med) {
			font-size: clamp(var(--fs-4), 6vw, var(--fs-6));
			line-height: 1.8;
			overflow-wrap: break-word;
		}
	}

	.youtube-cta {
		align-self: flex-end;
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		color: var(--c-fg);
		font-variation-settings: var(--fv-700);
		text-decoration: none;
	}

	.youtube-cta .link-text {
		text-decoration: underline;
	}

	.youtube-cta :global(.icon) {
		color: var(--c-red);
	}

	.youtube-cta::after {
		content: none;
	}

	header :global(svg) {
		stroke-width: 4px;
	}

	.flex {
		flex-wrap: wrap;
		align-items: center;
		white-space: nowrap;

		span {
			display: inline-flex;
			align-items: center;
		}
	}
</style>
