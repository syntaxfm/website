<script lang="ts">
	import Icon from '#lib/Icon.svelte';
	import type { Platform } from '#lib/social/platforms.ts';

	// A platform's round badge in its own colours: its icon, or its picture where it has no icon

	const { platform, size = 48 }: { platform: Platform; size?: number } = $props();
</script>

<span
	class="badge"
	style:--badge-bg={platform.bg}
	style:--badge-fg={platform.fg ?? '#fff'}
	style:--badge-size="{size}px"
>
	{#if platform.icon}
		<Icon name={platform.icon} width={size / 2} height={size / 2} />
	{:else if platform.image}
		<img src={platform.image} alt="" />
	{/if}
</span>

<style>
	.badge {
		flex-shrink: 0;
		display: grid;
		place-items: center;
		inline-size: var(--badge-size, 48px);
		block-size: var(--badge-size, 48px);
		color: var(--badge-fg, var(--c-white));
		background: var(--badge-bg, transparent);
		border-radius: 50%;
		overflow: hidden;

		img {
			inline-size: 100%;
			block-size: 100%;
			object-fit: cover;
		}
	}
</style>
