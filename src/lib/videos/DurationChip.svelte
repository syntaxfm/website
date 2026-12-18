<script lang="ts">
	import format_time from '$utilities/format_time';
	import { to_iso_duration } from './video_description';

	// Laid over the bottom right of a thumbnail: its parent must be positioned
	let { seconds }: { seconds?: number | null } = $props();
</script>

{#if seconds}
	<time datetime={to_iso_duration(seconds)}>{format_time(seconds)}</time>
{/if}

<style>
	time {
		position: absolute;
		right: 6px;
		bottom: 6px;
		padding: 1px 5px;
		border-radius: var(--br-small);
		background: color-mix(in lch, var(--c-black), transparent 20%);
		color: var(--c-white);
		font-size: var(--fs-1);
		line-height: 1.4;
		font-variant-numeric: tabular-nums;
		pointer-events: none;
	}
</style>
