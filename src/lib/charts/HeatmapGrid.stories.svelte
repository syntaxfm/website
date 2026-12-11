<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import HeatmapGrid from './HeatmapGrid.svelte';

	const LABELS = ['Stopping', 'Enjoyment', 'Pressure', 'Skills', 'Sleep', 'Agents'];
	const RAW = [
		[1, 0.14, 0.29, 0.05, 0.41, 0.42],
		[0.14, 1, -0.15, -0.37, 0.02, 0.15],
		[0.29, -0.15, 1, 0.17, 0.29, 0.21],
		[0.05, -0.37, 0.17, 1, 0.07, 0],
		[0.41, 0.02, 0.29, 0.07, 1, 0.27],
		[0.42, 0.15, 0.21, 0, 0.27, 1]
	];
	const MATRIX = RAW.map((row, r) =>
		row.map((value, c) => ({
			value,
			is_diagonal: r === c,
			formatted_value: r === c ? '1.00' : value.toFixed(2)
		}))
	);

	const { Story } = defineMeta({
		title: 'Charts/HeatmapGrid',
		component: HeatmapGrid
	});
</script>

<script lang="ts">
	let selected = $state<[number, number]>([0, 4]);
</script>

<Story
	name="Interactive"
	args={{
		labels: LABELS,
		matrix: MATRIX,
		max_magnitude: 0.55,
		aria_label: 'Spearman correlation matrix'
	}}
>
	{#snippet template(args)}
		<HeatmapGrid
			{...args}
			{selected}
			on_select={(row, col) => {
				selected = [row, col];
			}}
		/>
	{/snippet}
</Story>
