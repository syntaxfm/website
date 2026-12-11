<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import QuadrantGrid from './QuadrantGrid.svelte';

	const { Story } = defineMeta({
		title: 'Charts/QuadrantGrid',
		component: QuadrantGrid
	});
</script>

<Story
	name="Default"
	args={{
		y_axis_label: 'High outside pressure ↑',
		x_axis_label: 'Own pull past stopping point →',
		caption: 'Respondents answering clearly high (4–5) or low (1–2) on both scales.',
		aria_label: 'Four-quadrant comparison by pull and outside pressure',
		cells: [
			{
				id: 'push',
				label: 'Outside pressure only',
				meta: 'n = 564',
				score_text: '2.05',
				score_label: 'mean enjoyment (1–5)',
				meter_percent: 26,
				meter_tone: 'secondary',
				metrics: [
					{ label: 'More enjoyment', value: '12%' },
					{ label: 'Sleep change', value: '29%' },
					{ label: 'Skills diminishing', value: '69%' }
				]
			},
			{
				id: 'both',
				label: 'Both',
				meta: 'n = 1,484',
				score_text: '2.54',
				score_label: 'mean enjoyment (1–5)',
				meter_percent: 38,
				meter_tone: 'secondary',
				metrics: [
					{ label: 'More enjoyment', value: '24%' },
					{ label: 'Sleep change', value: '66%' },
					{ label: 'Skills diminishing', value: '67%' }
				]
			},
			{
				id: 'neither',
				label: 'Neither',
				meta: 'n = 268',
				score_text: '2.82',
				score_label: 'mean enjoyment (1–5)',
				meter_percent: 46,
				meter_tone: 'secondary',
				metrics: [
					{ label: 'More enjoyment', value: '33%' },
					{ label: 'Sleep change', value: '12%' },
					{ label: 'Skills diminishing', value: '39%' }
				]
			},
			{
				id: 'pull',
				label: 'Own pull only',
				meta: 'n = 173',
				score_text: '3.30',
				score_label: 'mean enjoyment (1–5)',
				meter_percent: 58,
				meter_tone: 'tertiary',
				is_highlighted: true,
				metrics: [
					{ label: 'More enjoyment', value: '46%' },
					{ label: 'Sleep change', value: '44%' },
					{ label: 'Skills diminishing', value: '48%' }
				]
			}
		]
	}}
/>
