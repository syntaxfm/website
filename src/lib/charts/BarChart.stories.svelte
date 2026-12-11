<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import BarChart from './BarChart.svelte';

	const { Story } = defineMeta({
		title: 'Charts/BarChart',
		component: BarChart
	});
</script>

<Story
	name="HighlightedCohort"
	args={{
		items: [
			{ id: '1', label: '1 never', sublabel: '195', value: 0.05, formatted_value: '5%' },
			{ id: '2', label: '2', sublabel: '350', value: 0.1, formatted_value: '10%' },
			{ id: '3', label: '3', sublabel: '513', value: 0.14, formatted_value: '14%' },
			{
				id: '4',
				label: '4',
				sublabel: '1,190',
				value: 0.33,
				formatted_value: '33%',
				is_highlighted: true
			},
			{
				id: '5',
				label: '5 daily',
				sublabel: '1,345',
				value: 0.37,
				formatted_value: '37%',
				is_highlighted: true
			}
		],
		aria_label: 'Response distribution across a 1 to 5 scale'
	}}
/>

<Story
	name="WrappedLabels"
	args={{
		items: [
			{ id: '1', label: '1 sharpening', sublabel: '120', value: 0.03, formatted_value: '3%' },
			{ id: '2', label: '2', sublabel: '325', value: 0.09, formatted_value: '9%' },
			{ id: '3', label: '3 steady', sublabel: '869', value: 0.24, formatted_value: '24%' },
			{
				id: '4',
				label: '4',
				sublabel: '1,366',
				value: 0.38,
				formatted_value: '38%',
				is_highlighted: true,
				tone: 'secondary'
			},
			{
				id: '5',
				label: '5 diminishing',
				sublabel: '913',
				value: 0.25,
				formatted_value: '25%',
				is_highlighted: true,
				tone: 'secondary'
			}
		],
		aria_label: 'Skill perception distribution'
	}}
/>
