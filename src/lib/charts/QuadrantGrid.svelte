<script lang="ts" module>
	import type { ChartTone } from './chart_utils';

	export interface QuadrantMetric {
		label: string;
		value: string;
	}

	export interface QuadrantCell {
		id: string;
		label: string;
		meta?: string;
		score_text: string;
		score_label: string;
		meter_percent: number;
		meter_tone?: ChartTone;
		is_highlighted?: boolean;
		metrics: readonly QuadrantMetric[];
	}
</script>

<script lang="ts">
	import { chart_tone_color } from './chart_utils';

	let {
		cells,
		y_axis_label,
		x_axis_label,
		caption = '',
		aria_label
	}: {
		cells: readonly QuadrantCell[];
		y_axis_label: string;
		x_axis_label: string;
		caption?: string;
		aria_label: string;
	} = $props();
</script>

<figure class="stack" style:--stack-gap="1rem" aria-label={aria_label}>
	<div class="frame">
		<span class="axis-y fs-micro">{y_axis_label}</span>
		<div class="grid-2x2">
			{#each cells as cell (cell.id)}
				<article class="cell graphic-card stack" class:peak={Boolean(cell.is_highlighted)}>
					<header class="split">
						<h3 class="h4 fv-700">{cell.label}</h3>
						{#if cell.meta}
							<span class="fs-micro num">{cell.meta}</span>
						{/if}
					</header>

					<div class="score flex">
						<strong class="fs-7 fv-700-i num">{cell.score_text}</strong>
						<span class="fs-micro">{cell.score_label}</span>
					</div>

					<div class="meter bg-shade-or-tint br-small" aria-hidden="true">
						<span
							class="fill"
							style:width="{Math.max(0, Math.min(100, cell.meter_percent))}%"
							style:background={chart_tone_color(cell.meter_tone ?? 'secondary')}
						></span>
					</div>

					<dl class="stats stack">
						{#each cell.metrics as metric (metric.label)}
							<div class="split">
								<dt>{metric.label}</dt>
								<dd class="fv-700 num">{metric.value}</dd>
							</div>
						{/each}
					</dl>
				</article>
			{/each}
		</div>
		<span class="axis-x fs-micro">{x_axis_label}</span>
	</div>

	{#if caption}
		<figcaption>
			<p class="readable">{caption}</p>
		</figcaption>
	{/if}
</figure>

<style>
	.frame {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.75rem;
		align-items: center;

		@media (--below-med) {
			grid-template-columns: 1fr;
		}
	}

	.axis-y {
		writing-mode: vertical-rl;
		transform: rotate(180deg);
		text-align: center;

		@media (--below-med) {
			writing-mode: horizontal-tb;
			transform: none;
			text-align: left;
		}
	}

	.axis-x {
		grid-column: 2;
		text-align: right;

		@media (--below-med) {
			grid-column: 1;
			text-align: left;
		}
	}

	.grid-2x2 {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.25rem;

		@media (--below-med) {
			grid-template-columns: 1fr;
		}
	}

	.cell {
		--graphic-card-border: var(--b-light);
		--graphic-card-radius: var(--br-medium);
		--graphic-card-shadow: none;
		--stack-gap: 0.85rem;

		padding: var(--pad-large);

		@media (--below-med) {
			padding: var(--pad-medium);
		}

		&.peak {
			--graphic-card-shadow: -4px 4px 0 var(--c-primary);
		}
	}

	.score {
		align-items: baseline;
	}

	.num {
		font-variant-numeric: tabular-nums;
	}

	.meter {
		height: 10px;
		overflow: hidden;
	}

	.fill {
		display: block;
		height: 100%;
	}

	.stats {
		--stack-gap: 0.35rem;

		border-top: solid 1px var(--c-fg-1);
		padding-top: 0.65rem;
	}
</style>
