<script lang="ts">
	import { format_count, format_percent, type StoppingSleepData } from './ai_health_data';

	let {
		split
	}: {
		split: StoppingSleepData;
	} = $props();

	let filled_units = $derived(Math.round(split.overranShare.proportion * 100));
	const UNITS = Array.from({ length: 100 }, (_, index) => index);
</script>

<div class="split-grid">
	<article class="stage">
		<header class="stage-head">
			<h3 class="h4 fv-700">Overran intended stopping time often or daily</h3>
			<strong class="fs-7 fv-700-i">{format_percent(split.overranShare.proportion)}</strong>
		</header>

		<div
			class="unit-grid"
			role="img"
			aria-label="{filled_units} out of 100 respondents overran their stopping time often or daily"
		>
			{#each UNITS as unit (unit)}
				<span class="dot" class:filled={unit < filled_units}></span>
			{/each}
		</div>

		<p class="fs-2 meta">
			<span>
				<span class="swatch filled" aria-hidden="true"></span>
				Often or daily: {format_count(split.overranShare.count)}
			</span>
			<span>
				<span class="swatch" aria-hidden="true"></span>
				Less often: {format_count(split.overranShare.total - split.overranShare.count)}
			</span>
		</p>
	</article>

	<article class="stage">
		<header class="stage-head">
			<h3 class="h4 fv-700">Moderate or greater sleep change by stopping habit</h3>
		</header>

		<div class="compare-bars">
			<div class="compare-row">
				<div class="compare-labels">
					<span class="fv-700">Overran often or daily</span>
					<span class="fs-2 muted">n = {format_count(split.overran.count)}</span>
				</div>
				<div class="track">
					<span class="fill high" style:width="{split.overran.sleepChangeRate * 100}%"></span>
					<strong class="fs-5 fv-700-i rate">{format_percent(split.overran.sleepChangeRate)}</strong
					>
				</div>
			</div>

			<div class="compare-row">
				<div class="compare-labels">
					<span class="fv-700">Rarely or never overran</span>
					<span class="fs-2 muted">n = {format_count(split.rarely.count)}</span>
				</div>
				<div class="track">
					<span class="fill low" style:width="{split.rarely.sleepChangeRate * 100}%"></span>
					<strong class="fs-5 fv-700-i rate">{format_percent(split.rarely.sleepChangeRate)}</strong>
				</div>
			</div>
		</div>

		<p class="fs-2 muted">
			Mid-scale stopping answers sit in neither group, so the two rates are not complements.
			Descriptive cohort difference, not a causal effect.
		</p>
	</article>
</div>

<style>
	.split-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.5rem;

		@media (--below-large) {
			grid-template-columns: 1fr;
		}
	}

	.stage {
		background: var(--c-bg);
		border: var(--b-light);
		border-radius: var(--br-medium);
		padding: var(--pad-medium);
		display: grid;
		gap: 1.25rem;
		align-content: space-between;
	}

	.stage-head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 1rem;
		font-variant-numeric: tabular-nums;
	}

	.unit-grid {
		display: grid;
		grid-template-columns: repeat(20, minmax(0, 1fr));
		gap: 5px;

		@media (--below-small) {
			grid-template-columns: repeat(10, minmax(0, 1fr));
		}
	}

	.dot {
		aspect-ratio: 1;
		border-radius: 2px;
		background: var(--c-fg-1);

		&.filled {
			background: var(--c-chart-2);
		}
	}

	.meta {
		margin: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1.25rem;
		color: var(--c-fg-7);

		> span {
			display: inline-flex;
			align-items: center;
			gap: 0.4rem;
		}
	}

	.swatch {
		width: 10px;
		height: 10px;
		border-radius: 2px;
		background: var(--c-fg-1);
		display: inline-block;

		&.filled {
			background: var(--c-chart-2);
		}
	}

	.compare-bars {
		display: grid;
		gap: 1.25rem;
	}

	.compare-row {
		display: grid;
		gap: 0.45rem;
	}

	.compare-labels {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 0.5rem;
	}

	.track {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		height: 2.5rem;
		background: var(--c-fg-05);
		border-radius: var(--br-small);
		padding-inline-end: 0.75rem;
	}

	.fill {
		height: 100%;
		border-radius: var(--br-small);

		&.high {
			background: var(--c-chart-2);
		}

		&.low {
			background: var(--c-chart-3);
		}
	}

	.rate {
		font-variant-numeric: tabular-nums;
	}

	.muted {
		margin: 0;
		color: var(--c-fg-6);
		font-variant-numeric: tabular-nums;
	}
</style>
