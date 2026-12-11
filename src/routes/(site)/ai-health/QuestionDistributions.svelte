<script lang="ts">
	import {
		QUESTION_CHART_SPECS,
		format_count,
		format_percent,
		highlight_share,
		type AiHealthDataset
	} from './ai_health_data';

	let {
		distributions
	}: {
		distributions: AiHealthDataset['distributions'];
	} = $props();
</script>

<div class="question-grid">
	{#each QUESTION_CHART_SPECS as spec (spec.id)}
		{@const buckets = distributions[spec.key]}
		{@const max_proportion = Math.max(...buckets.map((item) => item.proportion), 0.01)}
		{@const highlighted = highlight_share(buckets, spec.highlight_levels)}
		<article class="question-card graphic-card stack">
			<header class="card-head">
				<div class="stack" style:--stack-gap="0.35rem">
					<h3 class="h4 fv-700">{spec.title}</h3>
					<p>{spec.question}</p>
				</div>
				<strong class="fs-6 fv-700-i headline br-small">
					{format_percent(highlighted.proportion)}
				</strong>
			</header>

			<div class="bars" role="img" aria-label="{spec.title} distribution by scale level">
				{#each buckets as bucket, index (bucket.value)}
					{@const is_highlighted = spec.highlight_levels.includes(bucket.value)}
					{@const bar_px = Math.max(4, Math.round((bucket.proportion / max_proportion) * 112))}
					<div class="col stack text-center">
						<div class="track">
							<span class="num fs-micro fv-700">{format_percent(bucket.proportion)}</span>
							<span
								class="bar"
								class:highlighted={is_highlighted}
								style:height="{bar_px}px"
								title="{spec.anchors[index]}: {format_count(bucket.count)} ({format_percent(
									bucket.proportion
								)})"
							></span>
						</div>
						<span class="anchor fs-micro">{spec.anchors[index]}</span>
						<span class="num count fs-micro">{format_count(bucket.count)}</span>
					</div>
				{/each}
			</div>
		</article>
	{/each}
</div>

<style>
	.question-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.25rem;

		@media (--below-large) {
			grid-template-columns: 1fr;
		}
	}

	.question-card {
		--graphic-card-border: var(--b-light);
		--graphic-card-radius: var(--br-medium);
		--graphic-card-shadow: none;
		--stack-gap: 1.25rem;

		padding: var(--pad-large);

		@media (--below-med) {
			padding: var(--pad-medium);
		}
	}

	.card-head {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 1rem;
	}

	.headline {
		background: var(--c-primary);
		color: var(--c-black);
		padding: 0.15rem 0.55rem;
		font-variant-numeric: tabular-nums;
		flex-shrink: 0;
	}

	.bars {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 0.65rem;
		align-items: stretch;
		margin-block-start: auto;
	}

	.col {
		--stack-gap: 0.3rem;

		align-items: center;
	}

	.num {
		font-variant-numeric: tabular-nums;
	}

	.count {
		margin-block-start: auto;
	}

	.anchor {
		line-height: 1.25;
	}

	.track {
		width: 100%;
		height: 138px;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		align-items: center;
		gap: 4px;
		border-bottom: solid 2px var(--c-fg-2);
	}

	.bar {
		width: 100%;
		border-radius: var(--br-small) var(--br-small) 0 0;
		background: var(--c-fg-2);

		&.highlighted {
			background: var(--c-chart-1);
		}
	}
</style>
