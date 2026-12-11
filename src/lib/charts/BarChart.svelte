<script lang="ts" module>
	import type { ChartTone } from './chart_utils';

	export interface BarChartItem {
		id: string;
		label: string;
		sublabel?: string;
		value: number;
		formatted_value?: string;
		is_highlighted?: boolean;
		tone?: ChartTone;
		tooltip_detail?: string;
	}
</script>

<script lang="ts">
	import { Bar, Chart, Highlight, Rule, Svg, Tooltip } from 'layerchart/svg';
	import { chart_tone_color } from './chart_utils';

	let {
		items,
		height = 148,
		aria_label
	}: {
		items: readonly BarChartItem[];
		height?: number;
		aria_label: string;
	} = $props();

	const ssr_width = typeof window === 'undefined' ? 420 : undefined;

	let max_value = $derived(Math.max(...items.map((item) => item.value), 0.01));
	let x_domain = $derived(items.map((item) => item.id));
</script>

<div class="stack" style:--stack-gap="0.4rem">
	<div class="chart-stage" style:height="{height}px" role="img" aria-label={aria_label}>
		<Chart
			ssr
			width={ssr_width}
			data={[...items]}
			x="id"
			xDomain={x_domain}
			xPadding={[0.08, 0.08]}
			y="value"
			yDomain={[0, max_value]}
			padding={{ top: 24, right: 2, bottom: 2, left: 2 }}
			tooltipContext={{ mode: 'band' }}
		>
			{#snippet children({ context })}
				{@const band_width = context.xScale.bandwidth ? context.xScale.bandwidth() : 0}
				<Svg>
					<Highlight area />
					{#each items as item (item.id)}
						{@const cx = Number(context.xScale(item.id)) + band_width / 2}
						{@const top_y = Number(context.yScale(item.value))}
						<Bar
							data={item}
							insets={{ left: 4, right: 4 }}
							radius={4}
							rounded="top"
							fill={item.is_highlighted
								? chart_tone_color(item.tone ?? 'primary')
								: 'var(--c-fg-2)'}
						/>
						<text class="bar-val" x={cx} y={top_y - 7}>
							{item.formatted_value ?? String(item.value)}
						</text>
					{/each}
					<Rule y={0} class="baseline-rule" />
				</Svg>

				<Tooltip.Root {context}>
					{#snippet children({ data })}
						<Tooltip.Header value={data.label} />
						<Tooltip.List>
							<Tooltip.Item
								label="Share"
								value={data.formatted_value ?? String(data.value)}
								valueAlign="right"
							/>
							{#if data.tooltip_detail ?? data.sublabel}
								<Tooltip.Item
									label="Responses"
									value={data.tooltip_detail ?? data.sublabel}
									valueAlign="right"
								/>
							{/if}
						</Tooltip.List>
					{/snippet}
				</Tooltip.Root>
			{/snippet}
		</Chart>
	</div>

	<div class="labels" style:--col-count={items.length}>
		{#each items as item (item.id)}
			<div class="col stack text-center">
				<span class="anchor fs-micro">{item.label}</span>
				{#if item.sublabel}
					<span class="sublabel fs-micro">{item.sublabel}</span>
				{/if}
			</div>
		{/each}
	</div>
</div>

<style>
	.chart-stage {
		width: 100%;
		min-width: 0;
	}

	.chart-stage :global(.baseline-rule) {
		stroke: var(--c-fg-2);
		stroke-width: 2;
	}

	.bar-val {
		fill: var(--c-fg);
		font-size: var(--fs-1);
		font-variation-settings: var(--fv-700);
		text-anchor: middle;
		font-variant-numeric: tabular-nums;
	}

	.labels {
		--col-count: 5;

		display: grid;
		grid-template-columns: repeat(var(--col-count), minmax(0, 1fr));
		gap: 0.5rem;
		align-items: stretch;
	}

	.col {
		--stack-gap: 0.2rem;

		align-items: center;
	}

	.anchor {
		line-height: 1.25;
	}

	.sublabel {
		margin-block-start: auto;
		font-variant-numeric: tabular-nums;
	}
</style>
