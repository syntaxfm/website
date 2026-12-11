<script lang="ts" module>
	export interface BubbleMatrixDatum {
		x_index: number;
		y_index: number;
		x_label: string;
		y_label: string;
		value: number;
	}
</script>

<script lang="ts">
	import { Chart, Svg, Tooltip } from 'layerchart/svg';
	import { chart_tone_color, scale_bubble_radius, type ChartTone } from './chart_utils';

	let {
		x_labels,
		y_labels,
		matrix,
		x_title = '',
		tone = 'primary',
		format_value = (value: number) => value.toLocaleString('en-US'),
		format_tooltip_title,
		height = 340,
		aria_label
	}: {
		x_labels: readonly string[];
		y_labels: readonly string[];
		matrix: readonly (readonly number[])[];
		x_title?: string;
		tone?: ChartTone;
		format_value?: (value: number) => string;
		format_tooltip_title?: (datum: BubbleMatrixDatum) => string;
		height?: number;
		aria_label: string;
	} = $props();

	const ssr_width = typeof window === 'undefined' ? 472 : undefined;

	let y_domain_desc = $derived([...y_labels].reverse());

	let cells = $derived.by(() => {
		const list: BubbleMatrixDatum[] = [];
		for (let y_index = y_labels.length - 1; y_index >= 0; y_index -= 1) {
			for (let x_index = 0; x_index < x_labels.length; x_index += 1) {
				list.push({
					x_index,
					y_index,
					x_label: x_labels[x_index],
					y_label: y_labels[y_index],
					value: matrix[x_index]?.[y_index] ?? 0
				});
			}
		}
		return list;
	});

	let max_value = $derived(Math.max(...cells.map((cell) => cell.value), 1));

	let left_padding = $derived.by(() => {
		const longest = Math.max(...y_labels.map((label) => label.length), 6);
		return Math.min(200, Math.max(90, Math.round(longest * 7.6) + 16));
	});

	let chart_padding = $derived({
		top: 6,
		right: 6,
		bottom: x_title ? 52 : 28,
		left: left_padding
	});
</script>

<div class="chart-stage" style:height="{height}px" role="img" aria-label={aria_label}>
	<Chart
		ssr
		width={ssr_width}
		data={cells}
		x="x_label"
		xDomain={[...x_labels]}
		y="y_label"
		yDomain={y_domain_desc}
		padding={chart_padding}
		tooltipContext={{ mode: 'manual' }}
	>
		{#snippet children({ context })}
			{@const cell_w = context.xScale.bandwidth ? context.xScale.bandwidth() : 48}
			{@const cell_h = context.yScale.bandwidth ? context.yScale.bandwidth() : 48}
			{@const inset = 3}
			{@const max_r = Math.max(8, Math.min(cell_w, cell_h) / 2 - 4)}
			{@const accent_color = chart_tone_color(tone)}

			<Svg>
				{#each y_domain_desc as y_label (y_label)}
					{@const cy = Number(context.yScale(y_label)) + cell_h / 2}
					<text class="axis-text" x={-12} y={cy} text-anchor="end" dominant-baseline="middle">
						{y_label}
					</text>
				{/each}

				{#each cells as cell (`${cell.x_index}-${cell.y_index}`)}
					{@const x0 = Number(context.xScale(cell.x_label))}
					{@const y0 = Number(context.yScale(cell.y_label))}
					{@const cx = x0 + cell_w / 2}
					{@const cy = y0 + cell_h / 2}
					{@const radius = scale_bubble_radius(cell.value, max_value, 4, max_r)}
					<g
						class="matrix-cell"
						role="presentation"
						onpointerenter={(event) => context.tooltip.show(event, cell)}
						onpointermove={(event) => context.tooltip.show(event, cell)}
						onpointerleave={() => context.tooltip.hide()}
					>
						<rect
							class="cell-bg"
							x={x0 + inset}
							y={y0 + inset}
							width={Math.max(0, cell_w - inset * 2)}
							height={Math.max(0, cell_h - inset * 2)}
							rx="4"
						/>
						{#if radius > 0}
							<circle class="bubble" {cx} {cy} r={radius} style:--bubble-color={accent_color} />
						{/if}
						<text class="bubble-num" x={cx} y={cy} dominant-baseline="middle">
							{format_value(cell.value)}
						</text>
					</g>
				{/each}

				{#each x_labels as x_label (x_label)}
					{@const cx = Number(context.xScale(x_label)) + cell_w / 2}
					<text class="axis-text" x={cx} y={context.height + 18} text-anchor="middle">
						{x_label}
					</text>
				{/each}

				{#if x_title}
					<text
						class="axis-title"
						x={context.width / 2}
						y={context.height + 42}
						text-anchor="middle"
					>
						{x_title}
					</text>
				{/if}
			</Svg>

			<Tooltip.Root {context}>
				{#snippet children({ data })}
					<Tooltip.Header
						value={format_tooltip_title
							? format_tooltip_title(data)
							: `${data.x_label} × ${data.y_label}`}
					/>
					<Tooltip.List>
						<Tooltip.Item
							label="Count"
							value={format_value(data.value)}
							color={accent_color}
							valueAlign="right"
						/>
					</Tooltip.List>
				{/snippet}
			</Tooltip.Root>
		{/snippet}
	</Chart>
</div>

<style>
	.chart-stage {
		width: 100%;
		min-width: 0;
	}

	.matrix-cell {
		cursor: default;
	}

	.cell-bg {
		fill: var(--c-fg-05);
	}

	.matrix-cell:hover .cell-bg {
		fill: var(--c-fg-1);
	}

	.bubble {
		--bubble-color: var(--c-chart-1);

		fill: color-mix(in oklab, var(--bubble-color) 48%, transparent);
		stroke: var(--bubble-color);
		stroke-width: 1.5;
	}

	.bubble-num {
		fill: var(--c-fg);
		font-size: var(--fs-1);
		text-anchor: middle;
		font-variant-numeric: tabular-nums;
	}

	.axis-text,
	.axis-title {
		fill: var(--c-fg);
		font-size: var(--fs-1);
	}
</style>
