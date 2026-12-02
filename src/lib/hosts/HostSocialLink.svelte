<script lang="ts">
	import Icon from '#lib/Icon.svelte';
	interface Props {
		host: {
			name: string | null;
			twitter?: string | null;
			github?: string | null;
			url?: string | null;
		};
	}

	let { host }: Props = $props();

	// if url is not prefixed with https, add it
	const http_host_url = host.url && /https?:/.test(host.url) ? host.url : `https://${host.url}`;
</script>

<span class="social-links">
	{#if host.twitter}
		<a
			href={`https://x.com/${host.twitter}`}
			target="_blank"
			class="social-icon"
			aria-label={`${host.name} on X`}
		>
			<Icon name="twitter" title={`${host.name} on X`} />
		</a>
	{/if}

	{#if host.github}
		<a
			href={`https://github.com/${host.github}`}
			target="_blank"
			class="social-icon"
			aria-label={`${host.name} on GitHub`}
		>
			<Icon name="github" title={`${host.name} on GitHub`} />
		</a>
	{/if}

	{#if host.url}
		<a
			href={http_host_url}
			target="_blank"
			rel="external"
			class="social-icon"
			aria-label={`${host.name}'s website`}
		>
			<Icon name="monitor" title={`${host.name}'s website`} />
		</a>
	{/if}
</span>

<style lang="postcss">
	/* Each icon sits in a finger-sized 44px target. The row's negative margin takes back the extra
	   room, so the first and last icons line up with the text around them as the icons alone did. */
	.social-links {
		--tap-size: 44px;
		--icon-box: 16px;

		display: inline-flex;
		margin: calc((var(--icon-box) - var(--tap-size)) / 2);
	}

	.social-icon {
		display: inline-grid;
		place-items: center;
		inline-size: var(--tap-size);
		block-size: var(--tap-size);
		color: var(--c-fg);

		&:hover {
			color: var(--c-primary);
		}

		/* The icon is the link: no external-link arrow after it */
		&::after {
			content: none;
		}
	}
</style>
