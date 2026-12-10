<script lang="ts">
	import {
		SURVEY_QUESTIONS,
		SURVEY_QUESTION_KEYS,
		format_count,
		get_strongest_associations,
		type AiHealthDataset,
		type SurveyQuestionKey,
		type SurveyScaleValue
	} from './ai_health_data';

	let {
		correlations,
		pair_counts,
		averages
	}: {
		correlations: AiHealthDataset['correlations'];
		pair_counts: AiHealthDataset['pairCounts'];
		averages: AiHealthDataset['averages'];
	} = $props();

	let selected_x = $state<SurveyQuestionKey>('q1');
	let selected_y = $state<SurveyQuestionKey>('q5');

	const SCALE: readonly SurveyScaleValue[] = [1, 2, 3, 4, 5];
	const SCALE_DESC: readonly SurveyScaleValue[] = [5, 4, 3, 2, 1];

	let associations = $derived(get_strongest_associations(correlations, 4));
	let active_matrix = $derived(pair_counts[`${selected_x}:${selected_y}`] ?? []);
	let active_rho = $derived(correlations[selected_x][selected_y].coefficient);
	let max_pair_count = $derived(Math.max(...active_matrix.flat(), 1));

	function select_pair(x: SurveyQuestionKey, y: SurveyQuestionKey) {
		if (x === y) return;
		selected_x = x;
		selected_y = y;
	}

	function heat_strength(coefficient: number | null): number {
		if (coefficient === null) return 0;
		return Math.min(1, Math.abs(coefficient) / 0.55);
	}

	function bubble_radius(count: number): number {
		if (count <= 0) return 0;
		return Number((4 + Math.sqrt(count / max_pair_count) * 18).toFixed(1));
	}
</script>

<div class="explorer">
	<div class="top-row">
		<article class="panel">
			<h3 class="h4 fv-700">Strongest associations</h3>
			<ol class="assoc-list">
				{#each associations as item (`${item.first}-${item.second}`)}
					{@const is_active =
						(selected_x === item.first && selected_y === item.second) ||
						(selected_x === item.second && selected_y === item.first)}
					<li>
						<button
							type="button"
							class="assoc-btn"
							class:active={is_active}
							onclick={() => select_pair(item.first, item.second)}
						>
							<span class="rho fv-700">ρ {item.coefficient.toFixed(2)}</span>
							<span class="copy">
								<strong class="fv-700">
									{SURVEY_QUESTIONS[item.first].label} &times; {SURVEY_QUESTIONS[item.second].label}
								</strong>
								<span class="fs-2 desc">{item.text}</span>
							</span>
						</button>
					</li>
				{/each}
			</ol>
			<p class="fs-1 note">Spearman rank correlation. Association does not establish cause.</p>
		</article>

		<article class="panel">
			<h3 class="h4 fv-700">Average response profile (1–5)</h3>
			<dl class="profile-list">
				{#each SURVEY_QUESTION_KEYS as key (key)}
					{@const meta = SURVEY_QUESTIONS[key]}
					{@const avg = averages[key]}
					{@const pct = ((avg - 1) / 4) * 100}
					<div class="profile-row">
						<dt class="fs-2">
							<strong class="fv-700">{meta.label}</strong>
							<span class="fs-1 ends">{meta.scale[1]} &rarr; {meta.scale[5]}</span>
						</dt>
						<dd>
							<div class="profile-track" aria-hidden="true">
								<span class="profile-fill" style:width="{pct}%"></span>
								<span class="profile-dot" style:left="{pct}%"></span>
							</div>
							<strong class="fs-3 fv-700 avg">{avg.toFixed(2)}</strong>
						</dd>
					</div>
				{/each}
			</dl>
			<p class="fs-1 note">Descriptive means only; the underlying questions remain ordinal.</p>
		</article>
	</div>

	<div class="matrix-row">
		<article class="panel">
			<h3 class="h4 fv-700">Spearman correlation map</h3>
			<div class="table-wrap">
				<table class="heatmap" aria-label="Spearman correlation matrix for survey variables">
					<thead>
						<tr>
							<th></th>
							{#each SURVEY_QUESTION_KEYS as col (col)}
								<th class="fs-1">{SURVEY_QUESTIONS[col].short_label}</th>
							{/each}
						</tr>
					</thead>
					<tbody>
						{#each SURVEY_QUESTION_KEYS as row (row)}
							<tr>
								<th class="fs-1 row-lbl">{SURVEY_QUESTIONS[row].short_label}</th>
								{#each SURVEY_QUESTION_KEYS as col (col)}
									{@const cell = correlations[row][col]}
									{@const rho = cell.coefficient}
									{@const is_diag = row === col}
									{@const is_selected =
										(selected_x === row && selected_y === col) ||
										(selected_x === col && selected_y === row)}
									<td>
										{#if is_diag}
											<span class="diag fs-1">1.00</span>
										{:else}
											<button
												type="button"
												class="heat-cell fs-1"
												class:pos={(rho ?? 0) >= 0}
												class:neg={(rho ?? 0) < 0}
												class:selected={is_selected}
												style:--strength={heat_strength(rho)}
												onclick={() => select_pair(row, col)}
												aria-pressed={is_selected}
											>
												{rho !== null ? rho.toFixed(2) : '-'}
											</button>
										{/if}
									</td>
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</article>

		<article class="panel">
			<header class="pair-head">
				<h3 class="h4 fv-700">
					{SURVEY_QUESTIONS[selected_x].short_label} &times; {SURVEY_QUESTIONS[selected_y]
						.short_label}
				</h3>
				<strong class="fs-4 fv-700-i rho-pill">
					ρ {active_rho !== null ? active_rho.toFixed(2) : '-'}
				</strong>
			</header>

			<svg
				class="bubble-svg"
				viewBox="0 0 380 340"
				role="img"
				aria-label="Response counts for {SURVEY_QUESTIONS[selected_x].label} by {SURVEY_QUESTIONS[
					selected_y
				].label}"
			>
				{#each SCALE_DESC as y_val, row_index (y_val)}
					{@const cy = 28 + row_index * 52}
					<text class="bubble-axis" x="98" y={cy + 4} text-anchor="end">
						{y_val}
						{SURVEY_QUESTIONS[selected_y].scale[y_val]}
					</text>
					{#each SCALE as x_val, col_index (x_val)}
						{@const cx = 132 + col_index * 54}
						{@const count = active_matrix[x_val - 1]?.[y_val - 1] ?? 0}
						{@const r = bubble_radius(count)}
						<rect class="cell-bg" x={cx - 24} y={cy - 24} width="48" height="48" rx="4" />
						{#if r > 0}
							<circle class="bubble" {cx} {cy} {r}>
								<title>
									{SURVEY_QUESTIONS[selected_x].short_label}
									{x_val} ({SURVEY_QUESTIONS[selected_x].scale[x_val]}) / {SURVEY_QUESTIONS[
										selected_y
									].short_label}
									{y_val} ({SURVEY_QUESTIONS[selected_y].scale[y_val]}): {format_count(count)}
								</title>
							</circle>
						{/if}
						<text class="bubble-num" x={cx} y={cy + 4}>{format_count(count)}</text>
					{/each}
				{/each}

				{#each SCALE as x_val, col_index (x_val)}
					{@const cx = 132 + col_index * 54}
					<text class="bubble-axis" x={cx} y="294" text-anchor="middle">{x_val}</text>
				{/each}
				<text class="bubble-title" x="240" y="322" text-anchor="middle">
					{SURVEY_QUESTIONS[selected_x].label}
				</text>
			</svg>

			<p class="fs-1 note">Circle size shows response count per combination.</p>
		</article>
	</div>
</div>

<style>
	.explorer {
		display: grid;
		gap: 1.5rem;
	}

	.top-row,
	.matrix-row {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.5rem;

		@media (--below-large) {
			grid-template-columns: 1fr;
		}
	}

	.panel {
		background: var(--c-bg);
		border: var(--b-light);
		border-radius: var(--br-medium);
		padding: var(--pad-medium);
		display: grid;
		gap: 1rem;
		align-content: start;
	}

	.assoc-list {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: 0.65rem;

		li {
			list-style: none;
		}
	}

	.assoc-btn {
		width: 100%;
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.75rem;
		align-items: start;
		text-align: left;
		background: var(--c-fg-05);
		color: var(--c-fg);
		border: solid 2px transparent;
		border-radius: var(--br-small);
		padding: 0.65rem 0.75rem;
		line-height: 1.4;

		&:hover {
			background: var(--c-fg-1);
		}

		&.active {
			border-color: var(--c-primary);
			background: var(--c-bg);
		}
	}

	.rho {
		background: var(--c-primary);
		color: var(--c-black);
		font-size: var(--fs-2);
		padding: 0.15rem 0.45rem;
		border-radius: var(--br-small);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.copy {
		display: grid;
		gap: 0.2rem;
	}

	.desc {
		color: var(--c-fg-7);
	}

	.profile-list {
		margin: 0;
		display: grid;
		gap: 0.85rem;
	}

	.profile-row {
		display: grid;
		gap: 0.35rem;

		dt {
			display: flex;
			justify-content: space-between;
			align-items: baseline;
			gap: 0.5rem;
			flex-wrap: wrap;
		}

		dd {
			margin: 0;
			display: grid;
			grid-template-columns: 1fr auto;
			align-items: center;
			gap: 0.75rem;
		}
	}

	.ends {
		color: var(--c-fg-6);
	}

	.profile-track {
		position: relative;
		height: 10px;
		background: var(--c-fg-1);
		border-radius: var(--br-small);
	}

	.profile-fill {
		position: absolute;
		inset: 0 auto 0 0;
		background: var(--c-chart-1);
		border-radius: var(--br-small);
	}

	.profile-dot {
		position: absolute;
		top: 50%;
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: var(--c-primary);
		border: solid 2px var(--c-fg);
		transform: translate(-50%, -50%);
	}

	.avg {
		font-variant-numeric: tabular-nums;
	}

	.table-wrap {
		overflow-x: auto;
	}

	.heatmap {
		width: 100%;
		border-collapse: separate;
		border-spacing: 4px;

		th {
			color: var(--c-fg-7);
			font-variation-settings: var(--fv-600);
			padding: 4px;
			text-align: center;
		}

		.row-lbl {
			text-align: right;
			padding-inline-end: 8px;
		}

		td {
			padding: 0;
			text-align: center;
		}
	}

	.diag {
		display: grid;
		place-items: center;
		height: 2.4rem;
		border-radius: var(--br-small);
		background: var(--c-fg-05);
		color: var(--c-fg-5);
		font-variant-numeric: tabular-nums;
	}

	.heat-cell {
		--strength: 0;

		width: 100%;
		height: 2.4rem;
		justify-content: center;
		padding: 0 4px;
		border-radius: var(--br-small);
		border: solid 2px transparent;
		color: var(--c-fg);
		font-variant-numeric: tabular-nums;

		&.pos {
			background: color-mix(in oklab, var(--c-chart-1) calc(var(--strength) * 75%), var(--c-bg));
		}

		&.neg {
			background: color-mix(in oklab, var(--c-chart-2) calc(var(--strength) * 75%), var(--c-bg));
		}

		&:hover {
			border-color: var(--c-fg);
		}

		&.selected {
			border-color: var(--c-primary);
			box-shadow: 0 0 0 1px var(--c-fg);
		}
	}

	.pair-head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 0.75rem;
	}

	.rho-pill {
		background: var(--c-primary);
		color: var(--c-black);
		padding: 0.15rem 0.55rem;
		border-radius: var(--br-small);
		font-variant-numeric: tabular-nums;
	}

	.bubble-svg {
		width: 100%;
		height: auto;
		display: block;
	}

	.cell-bg {
		fill: var(--c-fg-05);
	}

	.bubble {
		fill: color-mix(in oklab, var(--c-chart-1) 50%, transparent);
		stroke: var(--c-chart-1);
		stroke-width: 1.5;
	}

	.bubble-num {
		fill: var(--c-fg);
		font-size: var(--fs-1);
		text-anchor: middle;
		font-variant-numeric: tabular-nums;
	}

	.bubble-axis,
	.bubble-title {
		fill: var(--c-fg-7);
		font-size: var(--fs-1);
	}

	.note {
		margin: 0;
		color: var(--c-fg-6);
	}
</style>
