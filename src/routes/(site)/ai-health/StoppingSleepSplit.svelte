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
	<article class="stage graphic-card stack">
		<header class="stage-head split">
			<h3 class="h4 fv-700">Overran intended stopping time often or daily</h3>
			<strong class="fs-7 fv-700-i rate">{format_percent(split.overranShare.proportion)}</strong>
		</header>

		<div
			class="unit-grid"
			role="img"
			aria-label="{filled_units} out of 100 respondents overran their stopping time often or daily"
		>
			{#each UNITS as unit (unit)}
				<span class="dot bg-shade-or-tint" class:filled={unit < filled_units}></span>
			{/each}
		</div>

		<div class="meta flex fs-caption">
			<span class="flex" style:--flex-gap="0.4rem">
				<span class="swatch filled" aria-hidden="true"></span>
				Often or daily: {format_count(split.overranShare.count)}
			</span>
			<span class="flex" style:--flex-gap="0.4rem">
				<span class="swatch bg-shade-or-tint" aria-hidden="true"></span>
				Less often: {format_count(split.overranShare.total - split.overranShare.count)}
			</span>
		</div>
	</article>

	<article class="stage graphic-card stack">
		<header class="split">
			<h3 class="h4 fv-700">Moderate or greater sleep change by stopping habit</h3>
		</header>

		<div class="stack" style:--stack-gap="1.25rem">
			<div class="stack" style:--stack-gap="0.45rem">
				<div class="split">
					<span class="fv-700">Overran often or daily</span>
					<span class="fs-caption rate">n = {format_count(split.overran.count)}</span>
				</div>
				<div class="track bg-shade-or-tint-light br-small">
					<span class="fill high br-small" style:width="{split.overran.sleepChangeRate * 100}%"
					></span>
					<strong class="fs-5 fv-700-i rate">{format_percent(split.overran.sleepChangeRate)}</strong
					>
				</div>
			</div>

			<div class="stack" style:--stack-gap="0.45rem">
				<div class="split">
					<span class="fv-700">Rarely or never overran</span>
					<span class="fs-caption rate">n = {format_count(split.rarely.count)}</span>
				</div>
				<div class="track bg-shade-or-tint-light br-small">
					<span class="fill low br-small" style:width="{split.rarely.sleepChangeRate * 100}%"
					></span>
					<strong class="fs-5 fv-700-i rate">{format_percent(split.rarely.sleepChangeRate)}</strong>
				</div>
			</div>
		</div>

		<p class="readable note">
			Mid-scale stopping answers sit in neither group, so the two rates are not complements.
			Descriptive cohort difference, not a causal effect.
		</p>
	</article>
</div>

<style>
	.split-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.25rem;

		@media (--below-large) {
			grid-template-columns: 1fr;
		}
	}

	.stage {
		--graphic-card-border: var(--b-light);
		--graphic-card-radius: var(--br-medium);
		--graphic-card-shadow: none;
		--stack-gap: 1.25rem;

		padding: var(--pad-large);

		@media (--below-med) {
			padding: var(--pad-medium);
		}
	}

	.stage-head {
		align-items: flex-start;
	}

	.note {
		margin-block-start: auto;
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

		&.filled {
			background: var(--c-chart-2);
		}
	}

	.meta {
		--flex-gap: 0.5rem 1.25rem;

		flex-wrap: wrap;
		align-items: center;
		font-variant-numeric: tabular-nums;
		margin-block-start: auto;

		> span {
			align-items: center;
		}
	}

	.swatch {
		width: 10px;
		height: 10px;
		border-radius: 2px;
		display: inline-block;

		&.filled {
			background: var(--c-chart-2);
		}
	}

	.track {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		height: 2.5rem;
		padding-inline-end: 0.75rem;
	}

	.fill {
		height: 100%;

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
</style>
