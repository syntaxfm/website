<script lang="ts">
	import { sparkline_points } from './seo_charts';

	// A trend line as wide as the space it's given

	let {
		values,
		label,
		height = 32
	}: { values: number[]; label: string; height?: number } = $props();

	let width = $state(0);
	let points = $derived(width > 0 ? sparkline_points(values, width, height) : []);
	let last_point = $derived(points.at(-1));
</script>

<div
	class="sparkline"
	role="img"
	aria-label={label}
	style:block-size="{height}px"
	bind:clientWidth={width}
>
	{#if width > 0}
		<svg {width} {height} viewBox="0 0 {width} {height}" aria-hidden="true">
			<polyline points={points.map((point) => `${point.x},${point.y}`).join(' ')} />
			{#if last_point}
				<circle cx={last_point.x} cy={last_point.y} r="4" />
			{/if}
		</svg>
	{/if}
</div>

<style>
	svg {
		display: block;
		overflow: visible;
	}

	polyline {
		fill: none;
		stroke: var(--c-chart-1);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	circle {
		fill: var(--c-chart-1);
		stroke: var(--c-bg);
		stroke-width: 2;
	}
</style>
