<script lang="ts">
	import { format, isThisYear } from 'date-fns';
	import { resolve } from '$app/paths';
	import DurationChip from '#lib/videos/DurationChip.svelte';
	import no_thumb from '../shows/no_thumb.png';
	import type { RankedContent } from './ranked';

	type Props = {
		item: RankedContent;
		rank: number;
	};
	let { item, rank }: Props = $props();
</script>

<a class="flex ranked-item" href={resolve(item.href)}>
	<span class="rank fs-caption size">{rank}</span>

	<div class="stack ranked-item-info">
		<p class="fs-body">{item.series}{item.number ? ` – #${item.number}` : ''}</p>
		<div class="thumbnail">
			<img
				src={item.thumbnail ?? no_thumb}
				srcset={item.thumbnail_srcset}
				sizes="(min-width: 900px) 248px, (min-width: 480px) 432px, calc(100vw - 116px)"
				loading="lazy"
				decoding="async"
				width="1280"
				height="720"
				alt={item.title}
			/>
			<DurationChip seconds={item.duration_seconds} />
		</div>
		<h4 class="fs-body fv-700-i">{item.title}</h4>
		{#if item.people.length > 0}
			<p class="fs-caption">{item.people.join(', ')}</p>
		{/if}
		<p class="fs-micro">
			<!-- Related items can be years old -->
			{format(item.date, isThisYear(item.date) ? 'MMM d' : 'MMM d, yyyy')}
		</p>
	</div>
</a>

<style>
	.ranked-item {
		color: inherit;
		text-decoration: none;
	}

	.ranked-item:hover h4 {
		text-decoration: underline;
	}

	.ranked-item-info {
		gap: 5px;
	}

	.thumbnail {
		position: relative;
	}

	img {
		display: block;
		border-radius: var(--br-medium);
		width: 100%;
		height: auto;
		aspect-ratio: 16 / 9;
		object-fit: cover;
	}

	.flex {
		gap: 20px;
	}

	.rank {
		--size: 32px;

		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--c-primary);
		color: var(--c-black);
		border-radius: var(--size);
	}
</style>
