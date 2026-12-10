<script lang="ts">
	import { format, parseISO } from 'date-fns';
	import AdminTable from '#lib/admin/AdminTable.svelte';
	import type { SiteVisits } from '$server/seo_tracker/site_visits';
	import BarList from './BarList.svelte';
	import { build_visit_tiles, page_visit_rows, source_visit_rows, type BarRow } from './seo_charts';
	import { format_count } from './seo_format';
	import StatTiles from './StatTiles.svelte';

	// Who came from search and from AI assistants (Plausible), under the rankings meant to bring
	// them: search on the left, AI on the right, broken links collapsed underneath

	const PREVIEW_ROWS = 5;

	let { visits }: { visits: SiteVisits } = $props();
	let open_lists = $state<Record<string, boolean>>({});

	let range = $derived(
		visits.recent_range.map((day) => format(parseISO(day), 'MMM d')).join(' – ')
	);
	let tiles = $derived(
		build_visit_tiles(
			[
				{ label: 'Visits from search', weekly: visits.search_visits },
				{ label: 'Visits from AI assistants', weekly: visits.ai_visits }
			],
			visits.recent_weeks
		)
	);
</script>

{#snippet visit_list(key: string, title: string, rows: BarRow[] | null)}
	{#if rows}
		<section class="visits-list">
			<h3>{title}</h3>
			{#if rows.length > 0}
				<BarList rows={open_lists[key] ? rows : rows.slice(0, PREVIEW_ROWS)} />
				{#if rows.length > PREVIEW_ROWS && !open_lists[key]}
					<button type="button" onclick={() => (open_lists[key] = true)}>
						Show all {rows.length}
					</button>
				{/if}
			{:else}
				<p class="admin-cell-muted">None</p>
			{/if}
		</section>
	{/if}
{/snippet}

<section id="seo-visits" class="stack">
	<div class="visits-head">
		<h2>Visits from search and AI</h2>
		<p class="admin-cell-muted">{range} vs the {visits.recent_weeks} weeks before</p>
	</div>

	<div class="admin-dashboard">
		<div class="stack">
			<StatTiles tiles={[tiles[0]]} trend_unit="weeks" />
			{@render visit_list(
				'search_pages',
				'Landing pages',
				visits.search_pages && page_visit_rows(visits.search_pages)
			)}
		</div>

		<div class="stack">
			<StatTiles tiles={[tiles[1]]} trend_unit="weeks" />
			{@render visit_list(
				'ai_sources',
				'Assistants',
				visits.ai_sources && source_visit_rows(visits.ai_sources)
			)}
			{@render visit_list(
				'ai_pages',
				'Landing pages',
				visits.ai_pages && page_visit_rows(visits.ai_pages)
			)}
		</div>
	</div>

	{#if visits.missing_pages}
		<details>
			<summary>Broken links people hit ({visits.missing_pages.length})</summary>
			<AdminTable is_empty={visits.missing_pages.length === 0}>
				{#snippet head()}
					<th>Address</th>
					<th class="admin-cell-number">Hits</th>
					<th>Came from</th>
				{/snippet}
				{#each visits.missing_pages as missing (missing.page)}
					<tr>
						<td class="admin-cell-title">{missing.page}</td>
						<td class="admin-cell-number" data-label="Hits">{format_count(missing.hits)}</td>
						<td>{missing.from.join(', ')}</td>
					</tr>
				{/each}
				{#snippet empty()}
					<tr><td colspan="3" class="admin-cell-muted">None</td></tr>
				{/snippet}
			</AdminTable>
		</details>
	{/if}

	{#if visits.errors.length > 0}
		<p class="admin-feedback" data-tone="negative">
			Plausible: {visits.errors
				.map((list_error) => `${list_error.list}: ${list_error.message}`)
				.join(' · ')}
		</p>
	{/if}
</section>

<style>
	.visits-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--pad-xsmall) var(--pad-medium);
	}

	.visits-list {
		display: grid;
		gap: var(--pad-small);
	}

	.visits-list h3 {
		font-size: var(--fs-3);
	}

	.visits-list > button {
		justify-self: start;
		padding-inline: var(--pad-small);
		font-size: var(--fs-2);
		color: var(--c-fg-6);

		&:hover {
			color: var(--c-primary);
		}
	}
</style>
