<script lang="ts">
	import Transcript from '#lib/transcript/Transcript.svelte';
	import { chapters_as_topics } from '#lib/videos/video_description.ts';

	let { data } = $props();
	let topics = $derived(chapters_as_topics(data.video.description.chapters));
</script>

<!-- The same transcript as an episode's, its chapters as the topics -->
<Transcript
	show={data.player_video}
	passages={data.passages}
	{topics}
	has_speakers={false}
	topic_name="Chapter"
/>
