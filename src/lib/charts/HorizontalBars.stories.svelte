<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import HorizontalBars from './HorizontalBars.svelte';

	const { Story } = defineMeta({
		title: 'Charts/HorizontalBars',
		component: HorizontalBars
	});
</script>

<Story
	name="CohortComparison"
	args={{
		max: 1,
		items: [
			{
				id: 'high',
				label: 'Overran often or daily',
				meta: 'n = 1,867',
				value: 0.63,
				formatted_value: '63%',
				tone: 'secondary'
			},
			{
				id: 'low',
				label: 'Rarely or never overran',
				meta: 'n = 1,034',
				value: 0.23,
				formatted_value: '23%',
				tone: 'tertiary'
			}
		]
	}}
/>
