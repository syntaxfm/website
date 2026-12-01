<script lang="ts">
	import { resolve } from '$app/paths';
	import { github_avatar } from '#lib/utils/github_avatar.ts';
	import HostSocialLink from './HostSocialLink.svelte';
	interface Props {
		guest?: boolean;
		host: {
			name: string;
			github?: string | null;
			twitter?: string | null;
			slug?: string | null;
		};
	}

	let { guest = false, host }: Props = $props();
</script>

<div class="person">
	<figure>
		<!--Kind of an interesting exemption to this: https://twitter.com/wesbos/status/1831327448266326385 -->
		<img src={github_avatar(host.github, 70)} alt="" width="70" height="70" decoding="async" />
		<figcaption>
			<p>
				{#if guest}
					<a href={resolve(`guest/${host.slug}`)}>{host.name}</a>
				{:else}
					{host.name}
				{/if}
				<span class="host-guest-tag fv-900-i grit">{guest ? 'Guest' : 'Host'}</span>
			</p>

			<div><HostSocialLink {host} /></div>
		</figcaption>
	</figure>
</div>

<style lang="postcss">
	.person {
		--host-border: 1px solid var(--line);

		border: var(--host-border, none);
		border-radius: 50px;
		position: relative;
		border-left: 0;
		padding-right: 0.5rem;
	}

	figure {
		display: grid;
		grid-template-columns: 70px 1fr;
		margin: 0;
	}

	figure img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: 50%;
	}

	figcaption {
		padding: 10px;
		display: flex;
		flex-direction: column;
		justify-content: center;
	}

	figcaption p {
		margin: 0;
		white-space: nowrap;
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.host-guest-tag {
		background: var(--c-yellow);
		color: var(--c-black);
		padding: 0 4px;
		transform: rotate(-3deg);
		font-size: var(--fs-2);
	}
</style>
