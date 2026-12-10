<script lang="ts">
	import { format_count, format_percent, type DriveQuadrantCell } from './ai_health_data';

	let {
		quadrants,
		classified_count,
		total_count
	}: {
		quadrants: readonly DriveQuadrantCell[];
		classified_count: number;
		total_count: number;
	} = $props();

	const ROWS = [true, false] as const;
	const COLUMNS = [false, true] as const;

	let ordered = $derived(
		ROWS.flatMap((is_pressure_high) =>
			COLUMNS.flatMap((is_pull_high) => {
				const found = quadrants.find(
					(item) => item.isPullHigh === is_pull_high && item.isPressureHigh === is_pressure_high
				);
				return found ? [found] : [];
			})
		)
	);

	let peak_enjoyment = $derived(
		Math.max(...quadrants.map((item) => item.meanEnjoyment ?? Number.NEGATIVE_INFINITY))
	);

	function meter_percent(mean_enjoyment: number | null): number {
		if (mean_enjoyment === null) return 0;
		return Math.max(0, Math.min(100, ((mean_enjoyment - 1) / 4) * 100));
	}
</script>

<figure
	class="quadrant"
	aria-label="Enjoyment and cost by whether prompting is driven by the respondent or by outside pressure"
>
	<div class="frame">
		<span class="axis-y">High outside pressure &uarr;</span>
		<div class="grid-2x2">
			{#each ordered as cell (cell.id)}
				{@const is_peak = cell.meanEnjoyment === peak_enjoyment}
				{@const is_above_mid = (cell.meanEnjoyment ?? 0) > 3}
				<article class="cell" class:peak={is_peak}>
					<header class="cell-head">
						<h3 class="h4 fv-700">{cell.label}</h3>
						<span class="fs-1 sample">n = {format_count(cell.count)}</span>
					</header>

					<p class="score">
						<strong class="fs-7 fv-700-i">{cell.meanEnjoyment?.toFixed(2) ?? '-'}</strong>
						<span class="fs-1">mean enjoyment (1–5)</span>
					</p>

					<div class="meter" aria-hidden="true">
						<span
							class="fill"
							class:positive={is_above_mid}
							style:width="{meter_percent(cell.meanEnjoyment)}%"
						></span>
					</div>

					<dl class="stats fs-2">
						<div>
							<dt>More enjoyment</dt>
							<dd class="fv-700">{format_percent(cell.increasedEnjoymentRate)}</dd>
						</div>
						<div>
							<dt>Sleep change</dt>
							<dd class="fv-700">{format_percent(cell.sleepChangeRate)}</dd>
						</div>
						<div>
							<dt>Skills diminishing</dt>
							<dd class="fv-700">{format_percent(cell.skillDiminishingRate)}</dd>
						</div>
					</dl>
				</article>
			{/each}
		</div>
		<span class="axis-x">Own pull past stopping point &rarr;</span>
	</div>
	<figcaption class="fs-2">
		{format_count(classified_count)} of {format_count(total_count)} respondents answered clearly high
		(4–5) or low (1–2) on both questions; mid-scale answers are excluded.
	</figcaption>
</figure>

<style>
	.quadrant {
		margin: 0;
		display: grid;
		gap: 1rem;
	}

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
		font-size: var(--fs-1);
		color: var(--c-fg-6);
		text-align: center;

		@media (--below-med) {
			writing-mode: horizontal-tb;
			transform: none;
			text-align: left;
		}
	}

	.axis-x {
		grid-column: 2;
		font-size: var(--fs-1);
		color: var(--c-fg-6);
		text-align: right;

		@media (--below-med) {
			grid-column: 1;
			text-align: left;
		}
	}

	.grid-2x2 {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem;

		@media (--below-med) {
			grid-template-columns: 1fr;
		}
	}

	.cell {
		background: var(--c-bg);
		border: var(--b-light);
		border-radius: var(--br-medium);
		padding: var(--pad-medium);
		display: grid;
		gap: 0.75rem;

		&.peak {
			border-color: var(--c-primary);
			box-shadow: var(--s-graphic);
		}
	}

	.cell-head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 0.5rem;
	}

	.sample {
		color: var(--c-fg-6);
		font-variant-numeric: tabular-nums;
	}

	.score {
		margin: 0;
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
		font-variant-numeric: tabular-nums;

		span {
			color: var(--c-fg-6);
		}
	}

	.meter {
		height: 10px;
		background: var(--c-fg-1);
		border-radius: var(--br-small);
		overflow: hidden;
	}

	.fill {
		display: block;
		height: 100%;
		background: var(--c-chart-2);

		&.positive {
			background: var(--c-chart-3);
		}
	}

	.stats {
		margin: 0;
		display: grid;
		gap: 0.35rem;
		border-top: solid 1px var(--c-fg-1);
		padding-top: 0.65rem;

		div {
			display: flex;
			justify-content: space-between;
			gap: 0.5rem;
		}

		dt {
			color: var(--c-fg-7);
		}

		dd {
			margin: 0;
			font-variant-numeric: tabular-nums;
		}
	}

	figcaption {
		color: var(--c-fg-6);
		line-height: 1.5;
	}
</style>
