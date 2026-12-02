<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Logo from '#lib/layout/Logo.svelte';
	import Nav from '#lib/layout/Nav.svelte';

	interface Props {
		page_type?: 'landing' | 'interior';
	}

	let { page_type = 'interior' }: Props = $props();
	const is_admin_route = $derived(
		page.url.pathname === '/admin' || page.url.pathname.startsWith('/admin/')
	);
	// Home's hero (HomeHero.svelte) runs up behind the header and carries its own big logo
	const has_home_hero = $derived(
		page.url.pathname === '/' && Boolean(page.data.hero_video || page.data.debug_live_stream)
	);

	// On a phone, once the header has scrolled away or while the menu is open, Nav pins the logo,
	// search and menu button to the top of the screen
	let is_past_header = $state(false);
	let is_menu_open = $state(false);
	const is_compact = $derived(is_past_header || is_menu_open);

	const watch_header: Attachment<HTMLElement> = (element) => {
		const observer = new IntersectionObserver(([entry]) => {
			is_past_header = !entry.isIntersecting;
		});
		observer.observe(element);
		return () => observer.disconnect();
	};
</script>

{#if !is_admin_route}
	<header {@attach watch_header} class={{ 'has-home-hero': has_home_hero }}>
		<div
			class={[
				'layout-main',
				{ 'has-home-hero': has_home_hero, 'is-over-hero': has_home_hero && !is_compact }
			]}
		>
			{#if page_type === 'interior'}
				{#if !has_home_hero}
					<a title="Syntax Podcast Home" href={resolve('')}>
						<Logo height="95px" />
					</a>
				{/if}
			{:else}
				<Logo height="185px" --logo-color="var(--c-primary)" />
			{/if}
			<Nav bind:is_open={is_menu_open} {is_compact} />
		</div>
	</header>
{/if}

<style>
	header {
		position: relative;
		z-index: 10;
		padding: 1.5rem 0;
	}

	header.has-home-hero {
		box-sizing: border-box;
		height: 165px;
		padding: 24px 0 48px;
	}

	.layout-main {
		display: flex;
		align-items: center;
		justify-content: space-between;

		--logo-color: light-dark(var(--c-black), var(--c-primary));
	}

	.layout-main.has-home-hero {
		justify-content: flex-end;
	}

	/* White over Home's video; the compact bar has the page's own background */
	.layout-main.is-over-hero {
		--c-fg: var(--c-white);
	}

	@media (width < 700px) {
		header.has-home-hero {
			height: 323px;
			padding: 24px 0 0;
		}

		.layout-main.has-home-hero {
			justify-content: center;
		}
	}
</style>
