<script lang="ts">
	import { line_point_coords, spread_label_ys, type LineSeries } from './ai_health_data';

	let {
		categories,
		series,
		domain,
		ticks,
		format_value,
		axis_title = '',
		zero_line = false,
		aria_label
	}: {
		categories: readonly string[];
		series: readonly LineSeries[];
		domain: { min: number; max: number };
		ticks: readonly number[];
		format_value: (value: number) => string;
		axis_title?: string;
		zero_line?: boolean;
		aria_label: string;
	} = $props();

	const WIDTH = 720;
	const BOX = { left: 56, top: 20, width: 590, height: 224 };

	let height = $derived(axis_title ? 300 : 270);

	function y_for(value: number): number {
		const span = domain.max - domain.min || 1;
		return Number((BOX.top + (1 - (value - domain.min) / span) * BOX.height).toFixed(1));
	}

	function x_for(index: number): number {
		const steps = Math.max(categories.length - 1, 1);
		return Number((BOX.left + (index / steps) * BOX.width).toFixed(1));
	}

	let plotted = $derived(
		series.map((item) => ({
			...item,
			points: line_point_coords(item.values, domain, BOX)
		}))
	);

	let end_ys = $derived(
		spread_label_ys(
			plotted.map((item) => item.points[item.points.length - 1]?.y ?? BOX.top),
			20,
			BOX.top + 8,
			BOX.top + BOX.height - 6
		)
	);
</script>

<div class="stack" style:--stack-gap="1rem">
	<div class="legend flex fs-caption">
		{#each series as item (item.id)}
			<span class="legend-item">
				<span class="swatch tone-{item.tone}" class:dashed={Boolean(item.dashed)} aria-hidden="true"
				></span>
				<span>{item.label}</span>
			</span>
		{/each}
	</div>

	<svg viewBox="0 0 {WIDTH} {height}" role="img" aria-label={aria_label}>
		{#each ticks as tick (tick)}
			{@const y = y_for(tick)}
			<line
				class="grid-line"
				class:zero={zero_line && tick === 0}
				x1={BOX.left}
				x2={BOX.left + BOX.width}
				y1={y}
				y2={y}
			/>
			<text class="tick-y" x={BOX.left - 10} y={y + 4}>{format_value(tick)}</text>
		{/each}

		{#each categories as label, index (label)}
			<text class="tick-x" x={x_for(index)} y={BOX.top + BOX.height + 24}>{label}</text>
		{/each}

		{#if axis_title}
			<text class="axis-label" x={BOX.left + BOX.width / 2} y={height - 6}>{axis_title}</text>
		{/if}

		{#each plotted as item, series_index (item.id)}
			<polyline
				class="series-line tone-{item.tone}"
				class:dashed={Boolean(item.dashed)}
				points={item.points.map((point) => `${point.x},${point.y}`).join(' ')}
			/>
			{#each item.points as point, index (`${item.id}-${index}`)}
				<circle class="series-dot tone-{item.tone}" cx={point.x} cy={point.y} r="4">
					<title>{item.label} ({categories[index]}): {format_value(point.value)}</title>
				</circle>
			{/each}
			{#if item.points.length > 0}
				{@const last = item.points[item.points.length - 1]}
				<text class="end-val tone-{item.tone}" x={last.x + 12} y={end_ys[series_index]}>
					{format_value(last.value)}
				</text>
			{/if}
		{/each}
	</svg>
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
		width: 22px;
		height: 3px;
		display: inline-block;
		border-radius: 2px;

		&.tone-primary {
			background: var(--c-chart-1);
		}

		&.tone-secondary {
			background: var(--c-chart-2);
		}

		&.tone-tertiary {
			background: var(--c-chart-3);
		}

		&.tone-muted {
			background: var(--c-fg-5);
		}

		&.dashed {
			background: repeating-linear-gradient(90deg, var(--c-fg-5) 0 5px, transparent 5px 9px);
		}
	}

	svg {
		width: 100%;
		height: auto;
		overflow: visible;
	}

	.grid-line {
		stroke: var(--c-fg-1);
		stroke-width: 1;

		&.zero {
			stroke: var(--c-fg-4);
			stroke-dasharray: 4 4;
		}
	}

	.tick-y {
		fill: var(--c-fg);
		font-size: var(--fs-1);
		text-anchor: end;
		font-variant-numeric: tabular-nums;
	}

	.tick-x,
	.axis-label {
		fill: var(--c-fg);
		font-size: var(--fs-1);
		text-anchor: middle;
	}

	.series-line {
		fill: none;
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;

		&.tone-primary {
			stroke: var(--c-chart-1);
		}

		&.tone-secondary {
			stroke: var(--c-chart-2);
		}

		&.tone-tertiary {
			stroke: var(--c-chart-3);
		}

		&.tone-muted {
			stroke: var(--c-fg-5);
		}

		&.dashed {
			stroke-dasharray: 6 6;
		}
	}

	.series-dot {
		&.tone-primary {
			fill: var(--c-chart-1);
		}

		&.tone-secondary {
			fill: var(--c-chart-2);
		}

		&.tone-tertiary {
			fill: var(--c-chart-3);
		}

		&.tone-muted {
			fill: var(--c-fg-5);
		}
	}

	.end-val {
		font-size: var(--fs-2);
		font-variation-settings: var(--fv-700);
		text-anchor: start;
		dominant-baseline: middle;
		font-variant-numeric: tabular-nums;

		&.tone-primary {
			fill: var(--c-chart-1);
		}

		&.tone-secondary {
			fill: var(--c-chart-2);
		}

		&.tone-tertiary {
			fill: var(--c-chart-3);
		}

		&.tone-muted {
			fill: var(--c-fg);
		}
	}
</style>
