<script lang="ts" module>
	import type { ChartTone } from './chart_utils';

	export interface HorizontalBarItem {
		id: string;
		label: string;
		meta?: string;
		value: number;
		max?: number;
		formatted_value?: string;
		tone?: ChartTone;
	}
</script>

<script lang="ts">
	import { chart_tone_color, clamp_percent } from './chart_utils';

	let {
		items,
		max
	}: {
		items: readonly HorizontalBarItem[];
		max?: number;
	} = $props();

	let resolved_max = $derived(max ?? Math.max(...items.map((item) => item.max ?? item.value), 1));
</script>

<div class="stack" style:--stack-gap="1.25rem">
	{#each items as item (item.id)}
		{@const pct = clamp_percent(item.value, 0, item.max ?? resolved_max)}
		<div class="stack" style:--stack-gap="0.45rem">
			<div class="split">
				<span class="fv-700">{item.label}</span>
				{#if item.meta}
					<span class="fs-caption num">{item.meta}</span>
				{/if}
			</div>
			<div class="track bg-shade-or-tint-light br-small">
				<span
					class="fill br-small"
					style:width="{pct}%"
					style:background={chart_tone_color(item.tone ?? 'primary')}
				></span>
				<strong class="fs-5 fv-700-i num">{item.formatted_value ?? String(item.value)}</strong>
			</div>
		</div>
	{/each}
</div>

<style>
	.track {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		height: 2.5rem;
		padding-inline-end: 0.75rem;
	}

	.fill {
		height: 100%;
	}

	.num {
		font-variant-numeric: tabular-nums;
	}
</style>
