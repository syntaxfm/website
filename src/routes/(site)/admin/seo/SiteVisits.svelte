<script lang="ts">
	import { format, parseISO } from 'date-fns';
	import AdminTable from '#lib/admin/AdminTable.svelte';
	import type { SiteVisits } from '$server/seo_tracker/site_visits';
	import BarList from './BarList.svelte';
	import { build_visit_tiles, visit_rows } from './seo_charts';
	import { format_count } from './seo_format';
	import StatTiles from './StatTiles.svelte';

	// Who came from search and AI assistants (Plausible), under the rankings meant to bring them

	let { visits }: { visits: SiteVisits } = $props();

	let tiles = $derived(
		build_visit_tiles(
			[
				{ label: 'Visits from search', weekly: visits.search_visits },
				{ label: 'Visits from AI assistants', weekly: visits.ai_visits }
			],
			visits.recent_weeks
		)
	);
	let range = $derived(
		visits.recent_range.map((day) => format(parseISO(day), 'MMM d')).join(' – ')
	);
	let lists = $derived([
		{
			key: 'ai-sources',
			title: 'AI assistants',
			rows: visits.ai_sources?.map((row) => ({ label: row.source, visits: row.visits })) ?? null
		},
		{
			key: 'search-pages',
			title: 'Landing pages from search',
			rows: visits.search_pages?.map((row) => ({ label: row.page, visits: row.visits })) ?? null
		},
		{
			key: 'ai-pages',
			title: 'Landing pages from AI',
			rows: visits.ai_pages?.map((row) => ({ label: row.page, visits: row.visits })) ?? null
		}
	]);
</script>

<section id="seo-visits" class="stack">
	<h2>Visits from search and AI</h2>
	<p class="admin-cell-muted">
		{range} against the {visits.recent_weeks} weeks before · Plausible
	</p>
	<StatTiles {tiles} trend_unit="weeks" />

	<div class="admin-dashboard">
		{#each lists as list (list.key)}
			{#if list.rows}
				<section class="admin-panel">
					<h3>{list.title}</h3>
					<div class="admin-panel-body">
						{#if list.rows.length > 0}
							<BarList rows={visit_rows(list.rows)} />
						{:else}
							<p class="admin-cell-muted">None</p>
						{/if}
					</div>
				</section>
			{/if}
		{/each}

		{#if visits.missing_pages}
			<section class="admin-panel">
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

	{#if visits.errors.length > 0}
		<p class="admin-feedback" data-tone="negative">
			Plausible: {visits.errors
				.map((list_error) => `${list_error.list}: ${list_error.message}`)
				.join(' · ')}
		</p>
	{/if}
</section>
