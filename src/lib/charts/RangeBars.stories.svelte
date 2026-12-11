<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import RangeBars from './RangeBars.svelte';

	const { Story } = defineMeta({
		title: 'Charts/RangeBars',
		component: RangeBars
	});
</script>

<Story
	name="OrdinalMeans"
	args={{
		items: [
			{
				id: 'stopping',
				label: 'Prompting past stopping time',
				value: 3.38,
				min: 1,
				max: 5,
				min_label: 'Never',
				max_label: 'Daily'
			},
			{
				id: 'enjoyment',
				label: 'Coding enjoyment or flow',
				value: 2.5,
				min: 1,
				max: 5,
				min_label: 'Less',
				max_label: 'More'
			},
			{
				id: 'pressure',
				label: 'Pressure to produce more',
				value: 3.87,
				min: 1,
				max: 5,
				min_label: 'Never',
				max_label: 'Daily'
			}
		]
	}}
/>
