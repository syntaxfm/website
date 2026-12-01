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
	<a href={http_host_url} target="_blank" rel="external" class="social-icon">
		<Icon name="monitor" title={`${host.name}'s website'`} />
	</a>
{/if}

<style lang="postcss">
	.social-icon {
		display: inline-block;

		--icon-size: 12px;
	}

	a {
		color: var(--c-fg);

		&:hover {
			color: var(--c-primary);
		}
	}
</style>
