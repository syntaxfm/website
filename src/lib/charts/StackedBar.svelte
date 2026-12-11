<script lang="ts" module>
	export type StackedBarLevel = 1 | 2 | 3 | 4 | 5;

	export interface StackedBarSegment {
		id: string;
		label: string;
		proportion: number;
		formatted_percent: string;
		detail?: string;
		level: StackedBarLevel;
	}
</script>

<script lang="ts">
	let {
		title = '',
		description = '',
		segments,
		min_label_proportion = 0.08,
		aria_label
	}: {
		title?: string;
		description?: string;
		segments: readonly StackedBarSegment[];
		min_label_proportion?: number;
		aria_label: string;
	} = $props();
</script>

<div class="stack" style:--stack-gap="0.75rem">
	{#if title || description}
		<div class="stack" style:--stack-gap="0.35rem">
			{#if title}
				<h3 class="h4 fv-700">{title}</h3>
			{/if}
			{#if description}
				<p class="readable">{description}</p>
			{/if}
		</div>
	{/if}

	<div class="bar bg-shade-or-tint-light br-small" role="img" aria-label={aria_label}>
		{#each segments as segment (segment.id)}
			<div
				class="seg level-{segment.level}"
				style:flex-basis="{segment.proportion * 100}%"
				title={segment.detail
					? `${segment.label}: ${segment.formatted_percent} (${segment.detail})`
					: `${segment.label}: ${segment.formatted_percent}`}
			>
				{#if segment.proportion >= min_label_proportion}
					<span class="pct fs-micro fv-700 br-small">{segment.formatted_percent}</span>
				{/if}
			</div>
		{/each}
	</div>

	<div class="scale-legend flex fs-micro">
		{#each segments as segment (segment.id)}
			<span class="legend-item">
				<span class="swatch level-{segment.level}" aria-hidden="true"></span>
				<span>{segment.label} ({segment.formatted_percent})</span>
			</span>
		{/each}
	</div>
</div>

<style>
	.bar {
		display: flex;
		width: 100%;
		min-height: 2.75rem;
		border: var(--b-xtra-light);
		overflow: hidden;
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
		--flex-gap: 0.35rem 1rem;

		flex-wrap: wrap;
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
