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
		<article class="question-card">
			<header class="card-head">
				<div>
					<h3 class="h4 fv-700">{spec.title}</h3>
					<p class="fs-2 prompt">{spec.question}</p>
				</div>
				<strong class="fs-6 fv-700-i headline">{format_percent(highlighted.proportion)}</strong>
			</header>

			<div class="bars" role="img" aria-label="{spec.title} distribution by scale level">
				{#each buckets as bucket, index (bucket.value)}
					{@const is_highlighted = spec.highlight_levels.includes(bucket.value)}
					{@const height_pct = (bucket.proportion / max_proportion) * 100}
					<div class="col">
						<span class="val fs-1 fv-700">{format_percent(bucket.proportion)}</span>
						<div class="track">
							<span
								class="bar"
								class:highlighted={is_highlighted}
								style:height="{height_pct}%"
								title="{spec.anchors[index]}: {format_count(bucket.count)} ({format_percent(
									bucket.proportion
								)})"
							></span>
						</div>
						<span class="anchor fs-1">{spec.anchors[index]}</span>
						<span class="count fs-1">{format_count(bucket.count)}</span>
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
		gap: 1.5rem;

		@media (--below-large) {
			grid-template-columns: 1fr;
		}
	}

	.question-card {
		background: var(--c-bg);
		border: var(--b-light);
		border-radius: var(--br-medium);
		padding: var(--pad-medium);
		display: grid;
		gap: 1.25rem;
		align-content: space-between;
	}

	.card-head {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 1rem;
	}

	.prompt {
		margin: 0.35rem 0 0;
		color: var(--c-fg-6);
		line-height: 1.5;
	}

	.headline {
		background: var(--c-primary);
		color: var(--c-black);
		padding: 0.15rem 0.55rem;
		border-radius: var(--br-small);
		font-variant-numeric: tabular-nums;
		flex-shrink: 0;
	}

	.bars {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 0.65rem;
		align-items: end;
	}

	.col {
		display: grid;
		gap: 0.3rem;
		justify-items: center;
		text-align: center;
	}

	.val,
	.count {
		font-variant-numeric: tabular-nums;
	}

	.count {
		color: var(--c-fg-5);
	}

	.anchor {
		color: var(--c-fg-7);
		line-height: 1.25;
	}

	.track {
		width: 100%;
		height: 120px;
		display: flex;
		align-items: flex-end;
		border-bottom: solid 2px var(--c-fg-2);
	}

	.bar {
		width: 100%;
		min-height: 3px;
		border-radius: var(--br-small) var(--br-small) 0 0;
		background: var(--c-fg-2);

		&.highlighted {
			background: var(--c-chart-1);
		}
	}
</style>
