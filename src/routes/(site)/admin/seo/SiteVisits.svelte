<script lang="ts">
	import { format, parseISO } from 'date-fns';
	import AdminTable from '#lib/admin/AdminTable.svelte';
	import type { SiteVisits } from '$server/seo_tracker/site_visits';
	import BarList from './BarList.svelte';
	import { build_visit_tiles, page_visit_rows, source_visit_rows, type BarRow } from './seo_charts';
	import { format_count } from './seo_format';
	import StatTiles from './StatTiles.svelte';

	// Who came from search and from AI assistants (Plausible), under the rankings meant to bring
	// them: search on the left with the broken links people hit, AI on the right

	let { visits }: { visits: SiteVisits } = $props();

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

{#snippet visit_list(title: string, rows: BarRow[] | null)}
	{#if rows}
		<section class="visits-list">
			<h3>{title}</h3>
			{#if rows.length > 0}
				<BarList {rows} />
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
				'Landing pages',
				visits.search_pages && page_visit_rows(visits.search_pages)
			)}
			{#if visits.missing_pages}
				<section class="visits-list">
					<h3>Broken links people hit</h3>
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
				</section>
			{/if}
		</div>

		<div class="stack">
			<StatTiles tiles={[tiles[1]]} trend_unit="weeks" />
			{@render visit_list('Assistants', visits.ai_sources && source_visit_rows(visits.ai_sources))}
			{@render visit_list('Landing pages', visits.ai_pages && page_visit_rows(visits.ai_pages))}
		</div>
	</div>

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
</style>
