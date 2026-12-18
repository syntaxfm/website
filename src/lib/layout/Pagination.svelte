<script lang="ts">
	import { flip } from 'svelte/animate';
	import { page as current_page } from '$app/state';
	import type { ResolvedPathname } from '$app/types';
	import { PER_PAGE } from '$const';
	import { quintOut } from 'svelte/easing';
	import { fade } from 'svelte/transition';
	interface Props {
		count: number;
		per_page?: number;
		page?: number;
		href_for?: (number: number) => ResolvedPathname;
	}

	function page_href(number: number): ResolvedPathname {
		const path = current_page.url.pathname;
		return (number > 1 ? `${path}?page=${number}` : path) as ResolvedPathname;
	}

	let { count, per_page = PER_PAGE, page = 1, href_for = page_href }: Props = $props();
	let total_pages = $derived(Math.ceil(count / per_page));
	function getNeighboringNumbers(number: number, maxNumber: number): number[] {
		const start: number = Math.max(1, number - 3);
		const end: number = Math.min(maxNumber, number + 3);

		const result: number[] = Array.from({ length: end - start + 1 }, (_, index) => start + index);

		return result;
	}

	let page_numbers = $derived(getNeighboringNumbers(page, total_pages));
</script>

<nav class="pagination-container" aria-label="Pages">
	<div class="pagination">
		{#if page > 1}
			<a title="First Page" aria-label="First page" href={href_for(1)}>←←</a>
			<a rel="prev" aria-label="Previous page" href={href_for(page - 1)}>←</a>
		{/if}
		{#each page_numbers as pageNumber (pageNumber)}
			<a
				in:fade
				animate:flip={{ duration: 200, easing: quintOut }}
				class="page-number"
				class:current={page === pageNumber}
				aria-current={page === pageNumber ? 'page' : undefined}
				href={href_for(pageNumber)}
				>{pageNumber}
			</a>
		{/each}
		{#if page < total_pages}
			<a rel="next" aria-label="Next page" href={href_for(page + 1)}>→</a>
			<a title="Last Page" aria-label="Last page" href={href_for(total_pages)}>→→</a>
		{/if}
	</div>
</nav>

<style lang="postcss">
	.pagination-container {
		display: flex;
		justify-content: center;
	}

	.pagination {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: max-content;
		justify-content: center;
		border: solid 2px var(--c-fg);
		border-radius: var(--br-medium);

		& > * {
			margin: 0;
			padding: 10px 20px;
			text-align: center;
		}

		a {
			color: var(--c-fg);
			transition: 0.2s ease background;
			font-variation-settings: var(--fv-700-italic);

			& + & {
				border-left: solid 2px var(--c-fg);
			}

			&.current {
				background: var(--c-primary);
				color: var(--c-black);
			}

			@media (--below-large) {
				&.page-number:not(.current) {
					display: none;
				}
			}
		}
	}
</style>
