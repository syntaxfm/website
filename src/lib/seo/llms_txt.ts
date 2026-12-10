// /llms.txt (https://llmstxt.org): a Markdown map of the site for AI agents. It says where the
// episodes, transcripts, topics and guests live, so an agent can go straight to the right page.
import { PODCAST_FEED_URL } from '$const';

export type LlmsEpisode = {
	number: number;
	title: string;
	slug: string;
	description: string | null;
	has_transcript: boolean;
};

export type LlmsTopic = {
	name: string;
	slug: string;
	count: number;
};

export type LlmsTxtInput = {
	site_url: string;
	episode_count: number;
	latest_episodes: LlmsEpisode[];
	topics: LlmsTopic[];
};

// Link text can't hold a bare `[` or `]`, and a list item must stay on one line
function link_text(text: string): string {
	return one_line(text).replace(/[[\]]/g, '\\$&');
}

function one_line(text: string): string {
	return text.replace(/\s+/g, ' ').trim();
}

function episode_line(site_url: string, episode: LlmsEpisode): string {
	const url = `${site_url}/show/${episode.number}/${episode.slug}`;
	const description = episode.description ? `: ${one_line(episode.description)}` : '';
	const transcript = episode.has_transcript ? ` [Transcript](${url}/transcript.md)` : '';
	return `- [#${episode.number}: ${link_text(episode.title)}](${url})${description}${transcript}`;
}

export function llms_txt({
	site_url,
	episode_count,
	latest_episodes,
	topics
}: LlmsTxtInput): string {
	return [
		'# Syntax',
		'',
		`> Syntax is a web development, coding, and AI engineering podcast and video channel hosted by Wes Bos, Scott Tolinski, and CJ Reynolds. ${episode_count} episodes cover JavaScript, TypeScript, CSS, frameworks, AI coding agents, MCP, local LLMs, tooling, servers, and the business of being a developer.`,
		'',
		`Every episode has a page at ${site_url}/show/{number}/{slug} with show notes and links. Most have a full transcript, with speaker names and timestamps, at ${site_url}/show/{number}/{slug}/transcript, and the same as Markdown at ${site_url}/show/{number}/{slug}/transcript.md. Each passage has its own link, ${site_url}/show/{number}/{slug}/transcript#t-{seconds}, for citing the exact moment. Topic pages at ${site_url}/tags/{slug} list everything on a topic. Guest pages at ${site_url}/guest/{name-slug} list a guest's episodes. Videos that aren't episodes each have a page at ${site_url}/videos/{slug}, most with YouTube's captions as a timestamped transcript at ${site_url}/videos/{slug}/transcript.`,
		'',
		`You may quote short excerpts and cite any page, with credit to Syntax and a link to it: ${site_url}/pages/terms-of-service#quoting-syntax`,
		'',
		'## Start here',
		'',
		`- [All episodes and videos](${site_url}/videos): every episode and video, newest first`,
		`- [Guests](${site_url}/guests): everyone who has been on the show`,
		`- [About](${site_url}/about): the hosts and the show`,
		`- [Snack Pack](${site_url}/snackpack): every issue of the newsletter`,
		`- [Sick Picks](${site_url}/sickpicks): what the hosts and guests recommend, by episode`,
		`- [AI Coding & Mental Health Survey](${site_url}/ai-health): interactive analysis of 3,593 developer survey responses`,
		`- [RSS feed](${PODCAST_FEED_URL}): every episode with its audio`,
		'',
		'## Topics',
		'',
		...topics.map(
			(topic) =>
				`- [${link_text(topic.name)}](${site_url}/tags/${topic.slug}): ${topic.count} items`
		),
		'',
		'## Latest episodes',
		'',
		...latest_episodes.map((episode) => episode_line(site_url, episode)),
		'',
		'## Optional',
		'',
		`- [Sitemap](${site_url}/sitemap.xml): every public page, including all episodes and transcripts`,
		''
	].join('\n');
}
