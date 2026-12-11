<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import LineChart from './LineChart.svelte';

	const { Story } = defineMeta({
		title: 'Charts/LineChart',
		component: LineChart
	});
</script>

<Story
	name="MultiSeriesPercent"
	args={{
		categories: ['1', '2', '3', '4', '5+'],
		series: [
			{
				id: 'enjoyment',
				label: 'Enjoyment increased',
				tone: 'primary',
				values: [0.18, 0.23, 0.28, 0.33, 0.37]
			},
			{
				id: 'sleep',
				label: 'Sleep change',
				tone: 'secondary',
				values: [0.32, 0.47, 0.59, 0.62, 0.66]
			},
			{
				id: 'skills',
				label: 'Skills diminishing',
				tone: 'muted',
				dashed: true,
				values: [0.63, 0.66, 0.64, 0.62, 0.58]
			}
		],
		domain: { min: 0, max: 1 },
		ticks: [0, 0.25, 0.5, 0.75, 1],
		format_value: (value) => `${Math.round(value * 100)}%`,
		axis_title: 'Concurrent tools',
		aria_label: 'Outcomes across concurrent tools'
	}}
/>

<Story
	name="DivergingWithZeroLine"
	args={{
		categories: ["Jan '22", "Jul '22", "Jan '23", "Jul '23", "Jan '24", "Jul '24"],
		series: [
			{ id: 'junior', label: 'Ages 22–25', tone: 'secondary', values: [-5, 0, -3, -9, -12, -15] },
			{ id: 'mid', label: 'Ages 26–30', tone: 'primary', values: [-3, 0, -1, -4, -5, -5] },
			{ id: 'senior', label: 'Ages 41–49', tone: 'tertiary', values: [-5, 0, 2, 4, 6, 8] }
		],
		domain: { min: -25, max: 15 },
		ticks: [-25, -15, -5, 0, 5, 15],
		format_value: (value) => `${value > 0 ? '+' : ''}${Math.round(value)}%`,
		zero_line: true,
		aria_label: 'Change from baseline across age bands'
	}}
/>
