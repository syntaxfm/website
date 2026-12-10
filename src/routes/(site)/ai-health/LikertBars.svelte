<script lang="ts">
	import {
		LIKERT_QUESTION_KEYS,
		SURVEY_QUESTIONS,
		format_count,
		format_percent,
		type AiHealthDataset,
		type SurveyScaleValue
	} from './ai_health_data';

	let {
		distributions
	}: {
		distributions: AiHealthDataset['distributions'];
	} = $props();

	const LEVELS: readonly SurveyScaleValue[] = [1, 2, 3, 4, 5];
</script>

<ol class="likert-list">
	{#each LIKERT_QUESTION_KEYS as key (key)}
		{@const meta = SURVEY_QUESTIONS[key]}
		{@const buckets = distributions[key]}
		<li class="likert-row">
			<div class="row-head">
				<h3 class="h4 fv-700">{meta.label}</h3>
				<p class="fs-2 prompt">{meta.prompt}</p>
			</div>

			<div class="bar" role="img" aria-label="{meta.label} response distribution">
				{#each LEVELS as level (level)}
					{@const bucket = buckets.find((item) => item.value === level)}
					{@const proportion = bucket?.proportion ?? 0}
					{@const count = bucket?.count ?? 0}
					{@const pct_text = format_percent(proportion)}
					<div
						class="seg level-{level}"
						style:flex-basis="{proportion * 100}%"
						title="{level} ({meta.scale[level]}): {pct_text} ({format_count(count)})"
					>
						{#if proportion >= 0.08}
							<span class="pct fs-1 fv-700">{pct_text}</span>
						{/if}
					</div>
				{/each}
			</div>

			<div class="scale-legend fs-1">
				{#each LEVELS as level (level)}
					{@const bucket = buckets.find((item) => item.value === level)}
					<span class="legend-item">
						<span class="swatch level-{level}" aria-hidden="true"></span>
						<span>{level}: {meta.scale[level]} ({format_percent(bucket?.proportion ?? 0)})</span>
					</span>
				{/each}
			</div>
		</li>
	{/each}
</ol>

<style>
	.likert-list {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: 2rem;
	}

	.likert-row {
		list-style: none;
		display: grid;
		gap: 0.65rem;
	}

	.row-head {
		display: grid;
		gap: 0.25rem;
	}

	.prompt {
		margin: 0;
		color: var(--c-fg-7);
	}

	.bar {
		display: flex;
		width: 100%;
		min-height: 2.75rem;
		border: var(--b-xtra-light);
		border-radius: var(--br-small);
		overflow: hidden;
		background: var(--c-fg-05);
	}

	.seg {
		min-width: 0;
		display: grid;
		place-items: center;
		border-right: solid 1px var(--c-bg);

		&:last-child {
			border-right: 0;
		}
	}

	.pct {
		padding: 2px 5px;
		border-radius: var(--br-small);
		background: color-mix(in oklab, var(--c-bg) 82%, transparent);
		color: var(--c-fg);
		font-variant-numeric: tabular-nums;
	}

	.level-1 {
		background: var(--c-chart-3);
	}

	.level-2 {
		background: color-mix(in oklab, var(--c-chart-3) 45%, var(--c-bg));
	}

	.level-3 {
		background: var(--c-fg-2);
	}

	.level-4 {
		background: color-mix(in oklab, var(--c-chart-2) 55%, var(--c-bg));
	}

	.level-5 {
		background: var(--c-chart-2);
	}

	.scale-legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem 1rem;
		color: var(--c-fg-7);
		font-variant-numeric: tabular-nums;
	}

	.legend-item {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
	}

	.swatch {
		width: 10px;
		height: 10px;
		border-radius: 2px;
		border: solid 1px var(--c-fg-3);
		flex-shrink: 0;
	}
</style>
