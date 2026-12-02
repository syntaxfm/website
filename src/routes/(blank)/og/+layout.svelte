<script lang="ts">
	// The frame a share image is drawn in: og_image.ts screenshots it at 1200×630
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<div class="og-container">
	{@render children()}
</div>

<style lang="postcss">
	.og-container {
		aspect-ratio: 1200 / 630;
		overflow: hidden;
		box-shadow: inset 0 0 0 10px var(--c-yellow);
	}
</style>
