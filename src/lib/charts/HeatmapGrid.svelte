<script lang="ts" module>
	export interface HeatmapCell {
		value: number | null;
		is_diagonal?: boolean;
		formatted_value?: string;
	}
</script>

<script lang="ts">
	import { heat_strength } from './chart_utils';

	let {
		labels,
		matrix,
		max_magnitude = 1,
		selected = null,
		on_select,
		aria_label
	}: {
		labels: readonly string[];
		matrix: readonly (readonly HeatmapCell[])[];
		max_magnitude?: number;
		selected?: readonly [number, number] | null;
		on_select?: (row_index: number, col_index: number) => void;
		aria_label: string;
	} = $props();

	function is_cell_selected(row_index: number, col_index: number): boolean {
		if (!selected) return false;
		const [sel_row, sel_col] = selected;
		return (
			(sel_row === row_index && sel_col === col_index) ||
			(sel_row === col_index && sel_col === row_index)
		);
	}
</script>

<div class="heatmap-scroll">
	<div class="heatmap" style:--col-count={labels.length} role="grid" aria-label={aria_label}>
		<div class="heatmap-row" role="row">
			<span role="columnheader"></span>
			{#each labels as label (label)}
				<span class="fs-micro fv-600 text-center" role="columnheader">{label}</span>
			{/each}
		</div>

		{#each labels as row_label, row_index (row_label)}
			<div class="heatmap-row" role="row">
				<span class="fs-micro fv-600 text-right row-lbl" role="rowheader">{row_label}</span>
				{#each labels as col_label, col_index (`${row_label}-${col_label}`)}
					{@const cell = matrix[row_index]?.[col_index]}
					{@const value = cell?.value ?? null}
					{@const is_diag = Boolean(cell?.is_diagonal)}
					{@const is_selected = is_cell_selected(row_index, col_index)}
					{@const text = cell?.formatted_value ?? (value !== null ? value.toFixed(2) : '-')}
					<div role="gridcell">
						{#if is_diag}
							<span class="diag fs-micro bg-shade-or-tint-light br-small num">{text}</span>
						{:else if on_select}
							<button
								type="button"
								class="heat-cell fs-micro br-small num"
								class:pos={(value ?? 0) >= 0}
								class:neg={(value ?? 0) < 0}
								class:selected={is_selected}
								style:--strength={heat_strength(value, max_magnitude)}
								onclick={() => on_select(row_index, col_index)}
								aria-pressed={is_selected}
							>
								{text}
							</button>
						{:else}
							<span
								class="heat-cell static fs-micro br-small num"
								class:pos={(value ?? 0) >= 0}
								class:neg={(value ?? 0) < 0}
								style:--strength={heat_strength(value, max_magnitude)}
							>
								{text}
							</span>
						{/if}
					</div>
				{/each}
			</div>
		{/each}
	</div>
</div>

<style>
	.heatmap-scroll {
		overflow-x: auto;
	}

	.heatmap {
		--col-count: 6;

		display: grid;
		gap: 4px;
		min-width: 390px;
	}

	.heatmap-row {
		display: grid;
		grid-template-columns: 74px repeat(var(--col-count), minmax(0, 1fr));
		gap: 4px;
		align-items: center;
	}

	.row-lbl {
		padding-inline-end: 6px;
	}

	.num {
		font-variant-numeric: tabular-nums;
	}

	.diag {
		display: grid;
		place-items: center;
		height: 2.4rem;
		color: var(--c-fg-5);
	}

	.heat-cell {
		--strength: 0;

		width: 100%;
		height: 2.4rem;
		justify-content: center;
		padding: 0 4px;
		border: solid 2px transparent;
		color: var(--c-fg);

		&.static {
			display: grid;
			place-items: center;
		}

		&.pos {
			background: color-mix(in oklab, var(--c-chart-1) calc(var(--strength) * 75%), var(--c-bg));
		}

		&.neg {
			background: color-mix(in oklab, var(--c-chart-2) calc(var(--strength) * 75%), var(--c-bg));
		}

		&:not(.static):hover {
			border-color: var(--c-fg);
		}

		&.selected {
			border-color: var(--c-primary);
			box-shadow: 0 0 0 1px var(--c-fg);
		}
	}
</style>
