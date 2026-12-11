<script lang="ts" module>
	import type { ChartTone } from './chart_utils';

	export interface RangeBarItem {
		id: string;
		label: string;
		value: number;
		min: number;
		max: number;
		min_label?: string;
		max_label?: string;
		formatted_value?: string;
		tone?: ChartTone;
	}
</script>

<script lang="ts">
	import { chart_tone_color, clamp_percent } from './chart_utils';

	let {
		items
	}: {
		items: readonly RangeBarItem[];
	} = $props();
</script>

<dl class="stack" style:--stack-gap="1.1rem">
	{#each items as item (item.id)}
		{@const pct = clamp_percent(item.value, item.min, item.max)}
		<div class="range-row stack" style:--stack-gap="0.35rem">
			<dt class="split">
				<strong class="fv-700">{item.label}</strong>
				{#if item.min_label && item.max_label}
					<span class="fs-micro">{item.min_label} &rarr; {item.max_label}</span>
				{/if}
			</dt>
			<dd>
				<div class="track bg-shade-or-tint br-small" aria-hidden="true">
					<span
						class="fill br-small"
						style:width="{pct}%"
						style:background={chart_tone_color(item.tone ?? 'primary')}
					></span>
					<span class="dot" style:left="{pct}%"></span>
				</div>
				<strong class="fv-700 num">{item.formatted_value ?? item.value.toFixed(2)}</strong>
			</dd>
		</div>
	{/each}
</dl>

<style>
	.range-row {
		dt {
			flex-wrap: wrap;
		}

		dd {
			display: grid;
			grid-template-columns: 1fr auto;
			align-items: center;
			gap: 0.75rem;
		}
	}

	.track {
		position: relative;
		height: 10px;
	}

	.fill {
		position: absolute;
		inset: 0 auto 0 0;
	}

	.dot {
		position: absolute;
		top: 50%;
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: var(--c-primary);
		border: solid 2px var(--c-fg);
		transform: translate(-50%, -50%);
	}

	.num {
		font-variant-numeric: tabular-nums;
	}
</style>
