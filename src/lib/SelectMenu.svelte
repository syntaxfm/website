<script lang="ts">
	import { anchor } from '$actions/anchor';
	import type { IconName } from './Icon.svelte';
	import Icon from './Icon.svelte';
	// Polyfill for Popover. Remove once Firefox supports it. https://caniuse.com/?search=popover
	import { browser } from '$app/env';
	import { page } from '$app/state';
	import type { ResolvedPathname } from '$app/types';
	import { apply, isSupported } from '@oddbird/popover-polyfill/fn';
	import { SvelteURLSearchParams } from 'svelte/reactivity';

	if (!isSupported() && browser) {
		apply();
	}
	interface Props {
		options: { value: string; label: string }[];
		button_icon?: IconName[number] | null;
		value_as_label?: boolean;
		button_text: string;
		popover_id: string;
		value?: string;
		onselect?: (value: string) => void;
		disabled?: boolean;
	}

	let {
		options,
		button_icon = null,
		value_as_label = false,
		button_text,
		popover_id,
		value = '',
		onselect,
		disabled = false
	}: Props = $props();
	let id = $derived(popover_id.replace('filter-', ''));
	// let searchParams = new URLSearchParams(window.location.search);
	//

	function generate_search_params(id: string, value: string): ResolvedPathname {
		const search_params = new SvelteURLSearchParams(page.url.search);
		// A new filter starts the list over, an old page number could be past its end
		search_params.delete('page');
		if (!value) {
			search_params.delete(id);
		} else {
			search_params.set(id, value);
		}
		const query = search_params.toString();
		return (query ? `${page.url.pathname}?${query}` : page.url.pathname) as ResolvedPathname;
	}

	function close_popover_when_selected(node: HTMLDivElement) {
		function handle_popover_selection(event: MouseEvent) {
			const target = event.target;
			if (!(target instanceof Element)) {
				return;
			}

			if (target.closest('a, button')) {
				node.hidePopover();
			}
		}

		node.addEventListener('click', handle_popover_selection);

		return () => {
			node.removeEventListener('click', handle_popover_selection);
		};
	}
</script>

<div style="position: relative;">
	<button
		type="button"
		{disabled}
		popovertarget={popover_id}
		use:anchor={{ id: popover_id, position: ['BOTTOM', 'LEFT'] }}
	>
		{#if button_icon}
			<Icon name={button_icon} />
		{/if}
		{#if value_as_label}
			{value}
		{/if}
		{button_text}
		<Icon name="down" />
	</button>
	<div popover id={popover_id} {@attach close_popover_when_selected}>
		<div class="select-menu-menu-wrapper">
			{#each options as option (option.value)}
				{#if onselect}
					<button
						type="button"
						class:selected={option.value === value}
						onclick={() => onselect(option.value)}>{option.label}</button
					>
				{:else}
					<a class:selected={option.value === value} href={generate_search_params(id, option.value)}
						>{option.label}</a
					>
				{/if}
			{/each}
		</div>
	</div>
</div>

<style lang="postcss">
	/* Placed by the anchor action: it scrolls when it's taller than the room under its button.
	   Opened before the page's scripts run, it's centered and still fits the window. */
	[popover] {
		background: var(--c-bg);
		box-shadow: inset 0 0 0 1px var(--c-black-1);
		border-radius: var(--br-medium);
		padding: 10px;
		border: none;
		max-width: calc(100vw - 32px);
		max-height: calc(100dvh - 32px);
		overflow-y: auto;
		overscroll-behavior: contain;
	}

	/* Layered so the admin's controls (admin.css) can give the trigger their look */
	@layer components {
		button {
			background: var(--c-fg-1);
			padding: 10px 2rem 8px;
			border-radius: var(--br-huge);
			font-size: var(--fs-2);
			display: flex;
			flex-wrap: nowrap;
			white-space: nowrap;
			align-items: center;
			gap: 10px;
			border: none;
			cursor: pointer;
			color: var(--c-fg);

			@media (--below-med) {
				padding-inline: 1.25rem;
			}

			&:hover {
				background: var(--c-fg-05);
			}
		}
	}

	.select-menu-menu-wrapper {
		flex-direction: column;
		gap: 10px;
		display: flex;
	}

	div[popover] :is(a, button) {
		background: none;
		text-align: left;
		box-shadow: none;
		padding: 8px 14px;
		cursor: pointer;
		font-size: var(--fs-4);
		color: var(--c-fg);
		border-radius: 4px;
		border: none;
		width: 100%;
		font-family: inherit;

		&:hover,
		&.selected {
			background: var(--c-black-1);
		}
	}
</style>
