<script lang="ts">
	import type { StatTile } from './seo_charts';
	import { format_change, format_count, format_percent, format_share_change } from './seo_format';
	import Sparkline from './Sparkline.svelte';

	// trend_unit: what each sparkline point is, for its label
	let {
		tiles,
		trend_unit = 'snapshots'
	}: { tiles: StatTile[]; trend_unit?: 'snapshots' | 'weeks' } = $props();

	function value_text(tile: StatTile): string {
		return tile.format === 'percent' ? format_percent(tile.value) : format_count(tile.value);
	}

	function change_text(tile: StatTile): string {
		const text =
			tile.format === 'percent' ? format_share_change(tile.change) : format_change(tile.change);
		return text || 'No change';
	}
</script>

<dl class="stat-tiles">
	{#each tiles as tile (tile.label)}
		{#if tile.value !== null}
			<div class="stat-tile">
				<dt>{tile.label}</dt>
				<dd class="stat-value">{value_text(tile)}</dd>
				{#if tile.change !== null}
					<dd
						class="stat-change"
						data-direction={change_text(tile).startsWith('+')
							? 'up'
							: change_text(tile).startsWith('-')
								? 'down'
								: null}
					>
						{change_text(tile)}
					</dd>
				{/if}
				{#if tile.trend.length > 1}
					<dd class="stat-trend">
						<Sparkline
							values={tile.trend}
							label={`${tile.label} over the last ${tile.trend.length} ${trend_unit}`}
						/>
					</dd>
				{/if}
			</div>
		{/if}
	{/each}
</dl>

<style>
	.stat-tiles {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
		gap: var(--pad-medium);
		margin: 0;
	}

	/* The value and its change share a line when there's room; the label and trend span the tile */
	.stat-tile {
		display: flex;
		flex-wrap: wrap;
		align-content: flex-start;
		align-items: baseline;
		gap: var(--pad-xsmall) var(--pad-small);
		padding: var(--pad-medium);
		border: 1px solid var(--admin-border);
		border-radius: var(--br-medium);
	}

	dt,
	.stat-trend {
		flex-basis: 100%;
	}

	dt {
		font-size: var(--fs-2);
		color: var(--admin-muted);
	}

	.stat-trend {
		margin-block-start: var(--pad-xsmall);
	}

	dd {
		margin: 0;
	}

	.stat-value {
		font-size: var(--fs-6);
		font-variation-settings: var(--fv-600);
		line-height: 1.1;
	}

	.stat-change {
		font-size: var(--fs-2);
		color: var(--admin-muted);
		white-space: nowrap;
	}

	.stat-change[data-direction='up'] {
		color: var(--c-chart-3);
	}

	.stat-change[data-direction='down'] {
		color: var(--admin-danger);
	}
</style>
