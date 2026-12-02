<script lang="ts">
	import ShowOg from '../ShowOg.svelte';

	let { data } = $props();
</script>

<!-- A page is drawn as a show with only a title -->
<ShowOg show={data.show} />
