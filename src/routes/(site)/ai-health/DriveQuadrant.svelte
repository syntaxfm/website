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
	class="stack"
	style:--stack-gap="1rem"
	aria-label="Enjoyment and cost by whether prompting is driven by the respondent or by outside pressure"
>
	<div class="frame">
		<span class="axis-y fs-micro">High outside pressure &uarr;</span>
		<div class="grid-2x2">
			{#each ordered as cell (cell.id)}
				{@const is_peak = cell.meanEnjoyment === peak_enjoyment}
				{@const is_above_mid = (cell.meanEnjoyment ?? 0) > 3}
				<article class="cell graphic-card stack" class:peak={is_peak}>
					<header class="split">
						<h3 class="h4 fv-700">{cell.label}</h3>
						<span class="fs-micro num">n = {format_count(cell.count)}</span>
					</header>

					<div class="score flex">
						<strong class="fs-7 fv-700-i num">{cell.meanEnjoyment?.toFixed(2) ?? '-'}</strong>
						<span class="fs-micro">mean enjoyment (1–5)</span>
					</div>

					<div class="meter bg-shade-or-tint br-small" aria-hidden="true">
						<span
							class="fill"
							class:positive={is_above_mid}
							style:width="{meter_percent(cell.meanEnjoyment)}%"
						></span>
					</div>

					<dl class="stats stack">
						<div class="split">
							<dt>More enjoyment</dt>
							<dd class="fv-700 num">{format_percent(cell.increasedEnjoymentRate)}</dd>
						</div>
						<div class="split">
							<dt>Sleep change</dt>
							<dd class="fv-700 num">{format_percent(cell.sleepChangeRate)}</dd>
						</div>
						<div class="split">
							<dt>Skills diminishing</dt>
							<dd class="fv-700 num">{format_percent(cell.skillDiminishingRate)}</dd>
						</div>
					</dl>
				</article>
			{/each}
		</div>
		<span class="axis-x fs-micro">Own pull past stopping point &rarr;</span>
	</div>
	<figcaption>
		<p class="readable">
			{format_count(classified_count)} of {format_count(total_count)} respondents answered clearly high
			(4–5) or low (1–2) on both questions; mid-scale answers are excluded.
		</p>
	</figcaption>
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
		background: var(--c-chart-2);

		&.positive {
			background: var(--c-chart-3);
		}
	}

	.stats {
		--stack-gap: 0.35rem;

		border-top: solid 1px var(--c-fg-1);
		padding-top: 0.65rem;
	}
</style>
