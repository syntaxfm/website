<script lang="ts">
	import Icon from '#lib/Icon.svelte';
	import { FEATURED_PODCAST_PLATFORMS, type Platform } from '#lib/social/platforms.ts';
	import PlatformBadge from './PlatformBadge.svelte';

	const { platforms = FEATURED_PODCAST_PLATFORMS }: { platforms?: Platform[] } = $props();
</script>

<div class="platform-links">
	{#each platforms as platform (platform.label)}
		<a href={platform.href} target="_blank" rel="noopener external" class="platform">
			<PlatformBadge {platform} />
			<span class="labels">
				<span class="name fv-700-i">{platform.label}</span>
				<span class="action">{platform.action}</span>
			</span>
			<Icon name="link-out" width={18} height={18} />
		</a>
	{/each}
</div>

<style lang="postcss">
	.platform-links {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 1rem;
		margin: 2rem auto;

		@media (--below-med) {
			flex-direction: column;
			align-items: stretch;
			max-width: 22rem;
		}
	}

	.platform {
		display: flex;
		align-items: center;
		gap: 1rem;
		min-width: 220px;
		padding: 0.75rem 1.25rem;
		color: var(--c-fg);
		background: var(--c-bg);
		border: var(--b-medium);
		border-radius: var(--br-large);
		box-shadow: var(--s-graphic);
		text-decoration: none;
		transition: transform 0.1s ease;

		@media (--below-med) {
			min-width: 0;
		}
	}

	.platform:hover {
		transform: translate(2px, -2px);
	}

	/* The card uses an explicit link-out icon, so suppress the global external-link ↗. */
	.platform::after {
		content: none;
	}

	.labels {
		display: flex;
		flex-direction: column;
		margin-right: auto;
	}

	.name {
		font-size: var(--fs-5);
		line-height: 1.1;
	}

	.action {
		font-size: var(--fs-1);
	}
</style>
