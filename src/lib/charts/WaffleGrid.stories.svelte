<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import WaffleGrid from './WaffleGrid.svelte';

	const { Story } = defineMeta({
		title: 'Charts/WaffleGrid',
		component: WaffleGrid
	});
</script>

<Story
	name="Default"
	args={{
		filled: 52,
		total: 100,
		columns: 20,
		tone: 'secondary',
		legend: [
			{ label: 'Often or daily: 1,867', is_filled: true },
			{ label: 'Less often: 1,726', is_filled: false }
		],
		aria_label: '52 out of 100 units filled'
	}}
/>
