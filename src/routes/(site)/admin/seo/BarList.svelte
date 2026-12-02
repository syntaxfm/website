<script lang="ts">
	import type { BarRow } from './seo_charts';

	// One line per item: its bar drawn behind the label across the full width, the value at the end.
	// A long label is cut short, but label_end (such as /transcript) always shows.

	let { rows }: { rows: BarRow[] } = $props();

	let max_value = $derived(Math.max(0, ...rows.map((row) => row.value)));
</script>

{#snippet label_text(row: BarRow)}
	<span class="bar-text">{row.label}</span>
	{#if row.label_end}
		<span class="bar-text-end">{row.label_end}</span>
	{/if}
{/snippet}

<ul class="bar-list">
	{#each rows as row (row.key)}
		<li>
			<span class="bar-label" title={row.label + (row.label_end ?? '')}>
				{#if row.value > 0}
					<span class="bar" aria-hidden="true" style:inline-size="{(row.value / max_value) * 100}%"
					></span>
				{/if}
				{#if row.href}
					<a href={row.href} target="_blank" rel="noopener noreferrer">{@render label_text(row)}</a>
				{:else}
					{@render label_text(row)}
				{/if}
			</span>
			<span class="bar-value">{row.value_text}</span>
			{#if row.detail}
				<span class="bar-detail">{row.detail}</span>
			{/if}
		</li>
	{/each}
</ul>

<style>
	.bar-list {
		display: grid;
		gap: 2px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 4.5rem;
		align-items: center;
		gap: var(--pad-small);
		font-size: var(--fs-2);
	}

	li:has(.bar-detail) {
		grid-template-columns: minmax(0, 1fr) 4.5rem 3rem;
	}

	.bar-label {
		position: relative;
		display: flex;
		min-inline-size: 0;
		padding: 4px var(--pad-small);
	}

	.bar {
		position: absolute;
		inset-block: 0;
		inset-inline-start: 0;
		min-inline-size: 2px;
		background: color-mix(in oklab, var(--c-chart-1) 40%, transparent);
		border-radius: var(--br-small);
	}

	a {
		position: relative;
		display: flex;
		min-inline-size: 0;
		color: inherit;
		text-decoration: none;

		&:hover {
			text-decoration: underline;
		}
	}

	.bar-text,
	.bar-text-end {
		position: relative;
		white-space: nowrap;
	}

	.bar-text {
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.bar-text-end {
		flex-shrink: 0;
	}

	.bar-value {
		font-variant-numeric: tabular-nums;
		text-align: end;
	}

	.bar-detail {
		color: var(--admin-muted);
		font-variant-numeric: tabular-nums;
	}
</style>
