<script lang="ts">
	import Tag from './Tag.svelte';

	type Props = {
		tags: { name: string; slug: string | null }[];
	};

	const { tags }: Props = $props();

	// On a phone a long list shows its first few tags and a button for the rest. The CSS below hides
	// from tag 7 on: keep the two in step.
	const PHONE_TAG_LIMIT = 6;

	let is_expanded = $state(false);
	let hidden_count = $derived(Math.max(0, tags.length - PHONE_TAG_LIMIT));
</script>

<div class={['tag-row flex', { 'is-expanded': is_expanded }]}>
	{#each tags as tag (tag.name)}
		<Tag name={tag.name} slug={tag.slug} />
	{/each}
	{#if hidden_count > 0 && !is_expanded}
		<button type="button" class="more-tags fs-caption" onclick={() => (is_expanded = true)}>
			+{hidden_count} more
		</button>
	{/if}
</div>

<style lang="postcss">
	.tag-row {
		flex-wrap: wrap;
	}

	.more-tags {
		display: none;
		padding: 4px 8px;
		color: var(--c-fg);
		background: none;
		border: dashed 1px var(--c-fg-6);
		border-radius: var(--br-small);
	}

	@media (--below-med) {
		.tag-row:not(.is-expanded) > :global(.tag:nth-child(n + 7)) {
			display: none;
		}

		.more-tags {
			display: inline-block;
		}
	}
</style>
