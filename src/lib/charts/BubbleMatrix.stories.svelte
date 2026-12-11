<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import BubbleMatrix from './BubbleMatrix.svelte';

	const { Story } = defineMeta({
		title: 'Charts/BubbleMatrix',
		component: BubbleMatrix
	});
</script>

<Story
	name="Default"
	args={{
		x_labels: ['1', '2', '3', '4', '5'],
		y_labels: [
			'1 No change',
			'2 Slight change',
			'3 Moderate change',
			'4 Major change',
			'5 Significant change'
		],
		matrix: [
			[280, 50, 36, 26, 16],
			[339, 126, 71, 75, 15],
			[244, 155, 143, 108, 42],
			[242, 181, 194, 242, 81],
			[148, 120, 178, 256, 225]
		],
		x_title: 'Prompting past stopping time',
		aria_label: 'Response counts by stopping time and sleep change'
	}}
/>

<Story
	name="LongAxisLabels"
	args={{
		x_labels: ['1', '2', '3', '4', '5'],
		y_labels: [
			'1 Sharpening',
			'2 Somewhat sharpening',
			'3 Holding steady',
			'4 Somewhat diminishing',
			'5 Diminishing'
		],
		matrix: [
			[14, 31, 108, 346, 425],
			[9, 81, 256, 507, 283],
			[21, 67, 229, 249, 93],
			[25, 87, 193, 185, 72],
			[51, 59, 83, 79, 40]
		],
		x_title: 'Coding enjoyment or flow',
		tone: 'secondary',
		aria_label: 'Response counts by enjoyment and perceived skill change'
	}}
/>
