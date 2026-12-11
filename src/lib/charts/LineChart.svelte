<script lang="ts" module>
	import type { ChartTone } from './chart_utils';

	export interface LineSeries {
		id: string;
		label: string;
		values: readonly number[];
		tone: ChartTone;
		dashed?: boolean;
	}
</script>

<script lang="ts">
	import { Axis, Chart, Highlight, Points, Rule, Spline, Svg, Tooltip } from 'layerchart/svg';
	import { chart_tone_color, spread_label_ys } from './chart_utils';

	let {
		categories,
		series,
		domain,
		ticks,
		format_value = (value: number) => String(value),
		axis_title = '',
		zero_line = false,
		height = 300,
		aria_label
	}: {
		categories: readonly string[];
		series: readonly LineSeries[];
		domain?: { min: number; max: number };
		ticks?: readonly number[];
		format_value?: (value: number) => string;
		axis_title?: string;
		zero_line?: boolean;
		height?: number;
		aria_label: string;
	} = $props();

	const ssr_width = typeof window === 'undefined' ? 680 : undefined;

	let rows = $derived(
		categories.map((category, index) => {
			const row: Record<string, string | number> = { category };
			for (const item of series) {
				row[item.id] = item.values[index] ?? 0;
			}
			return row;
		})
	);

	let chart_series = $derived(
		series.map((item) => ({
			key: item.id,
			label: item.label,
			color: chart_tone_color(item.tone)
		}))
	);

	let y_domain = $derived.by(() => {
		if (domain) return [domain.min, domain.max] as [number, number];
		const all_values = series.flatMap((item) => item.values);
		const min_val = Math.min(...all_values, 0);
		const max_val = Math.max(...all_values, 1);
		return [min_val, max_val] as [number, number];
	});

	let y_keys = $derived(series.map((item) => item.id));
	let chart_padding = $derived({
		top: 18,
		right: 68,
		bottom: axis_title ? 54 : 30,
		left: 52
	});

	function end_label_ys(y_scale: (value: number) => number, plot_height: number): number[] {
		const targets = series.map((item) => {
			const last = item.values[item.values.length - 1];
			return last === undefined ? 0 : y_scale(last);
		});
		return spread_label_ys(targets, 20, 8, Math.max(24, plot_height - 6));
	}
</script>

<div class="stack" style:--stack-gap="1rem">
	<div class="legend flex fs-caption">
		{#each series as item (item.id)}
			<span class="legend-item">
				<span
					class="swatch"
					class:dashed={Boolean(item.dashed)}
					style:--swatch-color={chart_tone_color(item.tone)}
					aria-hidden="true"
				></span>
				<span>{item.label}</span>
			</span>
		{/each}
	</div>

	<div class="chart-stage" style:height="{height}px" role="img" aria-label={aria_label}>
		<Chart
			ssr
			width={ssr_width}
			data={rows}
			x="category"
			xDomain={[...categories]}
			y={y_keys}
			yDomain={y_domain}
			series={chart_series}
			padding={chart_padding}
			tooltipContext={{ mode: 'band' }}
		>
			{#snippet children({ context })}
				{@const end_ys = end_label_ys(
					(value: number) => Number(context.yScale(value)),
					context.height
				)}
				{@const last_category = categories[categories.length - 1]}
				{@const band_width = context.xScale.bandwidth ? context.xScale.bandwidth() : 0}
				{@const end_x = Number(context.xScale(last_category)) + band_width / 2 + 12}

				<Svg>
					<Axis
						placement="left"
						ticks={ticks ? [...ticks] : undefined}
						grid
						tickLength={0}
						format={(value: number) => format_value(Number(value))}
					/>
					<Axis
						placement="bottom"
						tickLength={0}
						label={axis_title || undefined}
						labelProps={{ dy: 6 }}
					/>
					{#if zero_line}
						<Rule y={0} class="zero-rule" />
					{/if}

					{#each series as item, series_index (item.id)}
						{@const color = chart_tone_color(item.tone)}
						{@const last_val = item.values[item.values.length - 1]}
						<Spline
							seriesKey={item.id}
							class="series-spline"
							stroke={color}
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-dasharray={item.dashed ? '6 6' : undefined}
						/>
						<Points seriesKey={item.id} r={4} fill={color} />
						{#if last_val !== undefined}
							<text
								class="end-val"
								x={end_x}
								y={end_ys[series_index]}
								fill={item.tone === 'muted' ? 'var(--c-fg)' : color}
							>
								{format_value(last_val)}
							</text>
						{/if}
					{/each}

					<Highlight lines points />
				</Svg>

				<Tooltip.Root {context}>
					{#snippet children({ data })}
						<Tooltip.Header value={String(data.category)} />
						<Tooltip.List>
							{#each series as item (item.id)}
								<Tooltip.Item
									label={item.label}
									value={format_value(Number(data[item.id]))}
									color={chart_tone_color(item.tone)}
									valueAlign="right"
								/>
							{/each}
						</Tooltip.List>
					{/snippet}
				</Tooltip.Root>
			{/snippet}
		</Chart>
	</div>
</div>

<style>
	.legend {
		--flex-gap: 0.5rem 1.25rem;

		flex-wrap: wrap;
	}

	.legend-item {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
	}

	.swatch {
		--swatch-color: var(--c-chart-1);

		width: 22px;
		height: 3px;
		display: inline-block;
		border-radius: 2px;
		background: var(--swatch-color);

		&.dashed {
			background: repeating-linear-gradient(90deg, var(--swatch-color) 0 5px, transparent 5px 9px);
		}
	}

	.chart-stage {
		width: 100%;
		min-width: 0;
	}

	.chart-stage :global(.series-spline) {
		stroke-width: 3;
	}

	.chart-stage :global(.zero-rule) {
		stroke: var(--c-fg-4);
		stroke-dasharray: 4 4;
	}

	.end-val {
		font-size: var(--fs-2);
		font-variation-settings: var(--fv-700);
		text-anchor: start;
		dominant-baseline: middle;
		font-variant-numeric: tabular-nums;
	}
</style>
