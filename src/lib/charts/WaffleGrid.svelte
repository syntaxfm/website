<script lang="ts" module>
	export interface WaffleLegendItem {
		label: string;
		is_filled: boolean;
	}
</script>

<script lang="ts">
	import { chart_tone_color, type ChartTone } from './chart_utils';

	let {
		filled,
		total = 100,
		columns = 20,
		tone = 'secondary',
		legend = [],
		aria_label
	}: {
		filled: number;
		total?: number;
		columns?: number;
		tone?: ChartTone;
		legend?: readonly WaffleLegendItem[];
		aria_label: string;
	} = $props();

	let clamped_filled = $derived(Math.max(0, Math.min(total, Math.round(filled))));
	let units = $derived(Array.from({ length: total }, (_, index) => index));
	let fill_color = $derived(chart_tone_color(tone));
</script>

<div class="waffle stack" style:--stack-gap="1rem">
	<div
		class="unit-grid"
		style:--cols={columns}
		style:--fill-color={fill_color}
		role="img"
		aria-label={aria_label}
	>
		{#each units as unit (unit)}
			<span class="dot bg-shade-or-tint" class:filled={unit < clamped_filled}></span>
		{/each}
	</div>

	{#if legend.length > 0}
		<div class="meta flex fs-caption" style:--fill-color={fill_color}>
			{#each legend as item (item.label)}
				<span class="legend-item flex" style:--flex-gap="0.4rem">
					<span
						class="swatch"
						class:filled={item.is_filled}
						class:bg-shade-or-tint={!item.is_filled}
						aria-hidden="true"
					></span>
					{item.label}
				</span>
			{/each}
		</div>
	{/if}
</div>

<style>
	.waffle {
		flex: 1;
	}

	.unit-grid {
		--cols: 20;
		--fill-color: var(--c-chart-2);

		display: grid;
		grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
		gap: 5px;

		@media (--below-small) {
			grid-template-columns: repeat(10, minmax(0, 1fr));
		}
	}

	.dot {
		aspect-ratio: 1;
		border-radius: 2px;

		&.filled {
			background: var(--fill-color);
		}
	}

	.meta {
		--flex-gap: 0.5rem 1.25rem;
		--fill-color: var(--c-chart-2);

		flex-wrap: wrap;
		align-items: center;
		font-variant-numeric: tabular-nums;
		margin-block-start: auto;
	}

	.legend-item {
		align-items: center;
	}

	.swatch {
		width: 10px;
		height: 10px;
		border-radius: 2px;
		display: inline-block;

		&.filled {
			background: var(--fill-color);
		}
	}
</style>
