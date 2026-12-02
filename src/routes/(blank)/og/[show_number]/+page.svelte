<script lang="ts">
	import ShowOg from '../ShowOg.svelte';

	let { data } = $props();
</script>

<ShowOg show={data.show} />
