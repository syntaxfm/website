<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import DurationChip from './DurationChip.svelte';

	const { Story } = defineMeta({
		title: 'Media/DurationChip',
		component: DurationChip
	});
</script>

<Story name="Under an hour" args={{ seconds: 45 * 60 + 3 }}>
	{#snippet template(args)}
		<div
			style="position: relative; width: min(320px, 100%); aspect-ratio: 16 / 9; background: var(--c-black-6);"
		>
			<DurationChip {...args} />
		</div>
	{/snippet}
</Story>

<Story name="Over an hour" args={{ seconds: 3600 + 2 * 60 + 15 }}>
	{#snippet template(args)}
		<div
			style="position: relative; width: min(320px, 100%); aspect-ratio: 16 / 9; background: var(--c-black-6);"
		>
			<DurationChip {...args} />
		</div>
	{/snippet}
</Story>
