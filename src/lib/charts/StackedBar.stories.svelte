<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import StackedBar from './StackedBar.svelte';

	const { Story } = defineMeta({
		title: 'Charts/StackedBar',
		component: StackedBar
	});
</script>

<Story
	name="FivePointScale"
	args={{
		title: 'Pressure to produce more',
		description: 'How often respondents feel pushed to ship faster because AI makes it possible.',
		segments: [
			{
				id: '1',
				label: '1: Never',
				proportion: 0.05,
				formatted_percent: '5%',
				detail: '195',
				level: 1
			},
			{
				id: '2',
				label: '2: Rarely',
				proportion: 0.1,
				formatted_percent: '10%',
				detail: '350',
				level: 2
			},
			{
				id: '3',
				label: '3: Sometimes',
				proportion: 0.14,
				formatted_percent: '14%',
				detail: '513',
				level: 3
			},
			{
				id: '4',
				label: '4: Often',
				proportion: 0.33,
				formatted_percent: '33%',
				detail: '1,190',
				level: 4
			},
			{
				id: '5',
				label: '5: Daily',
				proportion: 0.37,
				formatted_percent: '37%',
				detail: '1,345',
				level: 5
			}
		],
		aria_label: 'Pressure to produce more response distribution'
	}}
/>
