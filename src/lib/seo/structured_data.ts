// schema.org JSON-LD, so search engines and AI agents can read who, what and when without guessing.
import { PODCAST_FEED_URL, PODCAST_LINKS, SITE_DESCRIPTION } from '$const';
import { get_faces_from_show, type Face } from '#lib/hosts/hosts_utils.ts';
import { SOCIAL_PLATFORMS } from '#lib/social/platforms.ts';
import { get_id_from_url } from '#lib/videos/utils.ts';
import type { Guest, Host, Link } from '$server/db/types';

type JsonLd = { [key: string]: unknown };

// Edge-cached page data has been through JSON, so its dates arrive as ISO strings
type DateValue = Date | string;

export type EpisodeSchemaShow = {
	number: number;
	title: string;
	slug: string;
	date: DateValue;
	url: string;
	youtube_url?: string | null;
	aiShowNote?: { links?: Pick<Link, 'name' | 'url'>[] } | null;
	guests: { guest: Pick<Guest, 'name' | 'name_slug' | 'twitter' | 'github' | 'url'> }[];
	hosts: { profile: Pick<Host, 'name' | 'username'> }[];
	meta?: {
		updated_at: DateValue;
		tags: { tag: { name: string; slug: string | null } }[];
	} | null;
	// Present once the episode has a transcript
	transcript?: { id: string } | null;
};

function series_id(site_url: string): string {
	return `${site_url}/#series`;
}

function organization_id(site_url: string): string {
	return `${site_url}/#organization`;
}

// Enough of Syntax for a page that isn't about it; Home has the rest under the same @id
function publisher(site_url: string): JsonLd {
	return {
		'@type': 'Organization',
		'@id': organization_id(site_url),
		name: 'Syntax',
		url: site_url,
		logo: `${site_url}/android-chrome-512x512.png`
	};
}

// What may be quoted, and how to credit it
function usage_info(site_url: string): string {
	return `${site_url}/pages/terms-of-service#quoting-syntax`;
}

// Where else the hosts are, by GitHub name. Anyone else has just their GitHub.
const HOST_LINKS: Readonly<Record<string, readonly string[]>> = {
	wesbos: ['https://x.com/wesbos', 'https://wesbos.com'],
	stolinski: ['https://x.com/stolinski'],
	w3cj: ['https://x.com/coding_garden', 'https://coding.garden']
};

function host_person(host: Face, site_url: string): JsonLd {
	return {
		'@type': 'Person',
		name: host.name,
		url: `${site_url}/about`,
		sameAs: host.github
			? [`https://github.com/${host.github}`, ...(HOST_LINKS[host.github] ?? [])]
			: undefined
	};
}

export type Breadcrumb = { name: string; path: string };

/** Where a page sits, from Home down to the page itself. */
export function breadcrumb_schema(crumbs: readonly Breadcrumb[], site_url: string): JsonLd {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: [{ name: 'Syntax', path: '/' }, ...crumbs].map(({ name, path }, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name,
			item: path === '/' ? site_url : `${site_url}${path}`
		}))
	};
}

/** Syntax itself, for Home and About. */
export function organization_schema(site_url: string): JsonLd {
	return {
		'@context': 'https://schema.org',
		...publisher(site_url),
		description: SITE_DESCRIPTION,
		founder: get_faces_from_show({ hosts: [], guests: [] }).map((host) =>
			host_person(host, site_url)
		),
		parentOrganization: { '@type': 'Organization', name: 'Sentry', url: 'https://sentry.io' },
		sameAs: [
			...PODCAST_LINKS.filter((link) => link.href !== PODCAST_FEED_URL).map((link) => link.href),
			...SOCIAL_PLATFORMS.map((platform) => platform.href)
		]
	};
}

/** The site, for Home: the name search engines show for it. */
export function website_schema(site_url: string): JsonLd {
	return {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		'@id': `${site_url}/#website`,
		name: 'Syntax',
		alternateName: ['Syntax.fm', 'Syntax Podcast'],
		url: site_url,
		inLanguage: 'en',
		publisher: { '@id': organization_id(site_url) }
	};
}

type SchemaGuest = EpisodeSchemaShow['guests'][number]['guest'];

function guest_person(guest: SchemaGuest, site_url: string): JsonLd {
	const same_as = [
		guest.twitter && `https://x.com/${guest.twitter}`,
		guest.github && `https://github.com/${guest.github}`,
		guest.url
	].filter(Boolean);
	return {
		'@type': 'Person',
		name: guest.name,
		url: `${site_url}/guest/${guest.name_slug}`,
		sameAs: same_as.length > 0 ? same_as : undefined
	};
}

// The later of two dates, as ISO. Migrated content can carry an updated_at older than the episode.
function latest_iso(first: DateValue, second: DateValue): string {
	return new Date(Math.max(new Date(first).getTime(), new Date(second).getTime())).toISOString();
}

/** When an episode came out and was last changed, as ISO, for its JSON-LD and its meta tags. */
export function episode_dates(show: Pick<EpisodeSchemaShow, 'date' | 'meta'>): {
	published: string;
	modified: string | undefined;
} {
	return {
		published: new Date(show.date).toISOString(),
		modified: show.meta ? latest_iso(show.date, show.meta.updated_at) : undefined
	};
}

/** The podcast itself, for Home. */
export function podcast_series_schema(site_url: string): JsonLd {
	const hosts = get_faces_from_show({ hosts: [], guests: [] });
	return {
		'@context': 'https://schema.org',
		'@type': 'PodcastSeries',
		'@id': series_id(site_url),
		name: 'Syntax',
		url: site_url,
		description: SITE_DESCRIPTION,
		image: `${site_url}/syntax-banner.png`,
		inLanguage: 'en',
		webFeed: PODCAST_FEED_URL,
		author: hosts.map((host) => host_person(host, site_url)),
		publisher: publisher(site_url),
		sameAs: PODCAST_LINKS.filter((link) => link.href !== PODCAST_FEED_URL).map((link) => link.href)
	};
}

/**
 * One episode. Its url is always the canonical one, whichever slug the visitor came in on.
 * `description` is the episode's summary (episode_summary).
 */
export function podcast_episode_schema(
	show: EpisodeSchemaShow,
	description: string,
	site_url: string
): JsonLd {
	const episode_url = `${site_url}/show/${show.number}/${show.slug}`;
	const hosts = get_faces_from_show(show).filter((face) => face.type === 'host');
	const guests = show.guests.map(({ guest }) => guest_person(guest, site_url));
	const tags = (show.meta?.tags ?? []).flatMap(({ tag }) =>
		tag.slug ? [{ '@type': 'Thing', name: tag.name, url: `${site_url}/tags/${tag.slug}` }] : []
	);
	const links = (show.aiShowNote?.links ?? []).map((link) => ({
		'@type': 'WebPage',
		name: link.name,
		url: link.url
	}));
	const { published, modified } = episode_dates(show);
	// The transcript page, and the same transcript as Markdown for agents
	const transcript = show.transcript
		? [
				{
					'@type': 'WebPage',
					name: `Transcript: ${show.title}`,
					url: `${episode_url}/transcript`
				},
				{
					'@type': 'DigitalDocument',
					name: `Transcript: ${show.title}`,
					url: `${episode_url}/transcript.md`,
					encodingFormat: 'text/markdown'
				}
			]
		: undefined;
	const youtube_id = get_id_from_url(show.youtube_url);
	const video = youtube_id
		? {
				'@type': 'VideoObject',
				'@id': `${episode_url}#video`,
				name: show.title,
				description,
				// Not every video has the largest picture; they all have this one
				thumbnailUrl: [
					`https://i.ytimg.com/vi/${youtube_id}/maxresdefault.jpg`,
					`https://i.ytimg.com/vi/${youtube_id}/hqdefault.jpg`
				],
				uploadDate: published,
				embedUrl: `https://www.youtube.com/embed/${youtube_id}`,
				contentUrl: `https://www.youtube.com/watch?v=${youtube_id}`,
				publisher: publisher(site_url)
			}
		: undefined;

	return {
		'@context': 'https://schema.org',
		'@type': 'PodcastEpisode',
		'@id': `${episode_url}#episode`,
		url: episode_url,
		name: show.title,
		episodeNumber: show.number,
		datePublished: published,
		dateModified: modified,
		description,
		image: `${site_url}/og/${show.number}.jpg`,
		inLanguage: 'en',
		associatedMedia: {
			'@type': 'AudioObject',
			contentUrl: show.url,
			encodingFormat: 'audio/mpeg'
		},
		partOfSeries: {
			'@type': 'PodcastSeries',
			'@id': series_id(site_url),
			name: 'Syntax',
			url: site_url,
			webFeed: PODCAST_FEED_URL
		},
		video,
		author: hosts.map((host) => host_person(host, site_url)),
		publisher: publisher(site_url),
		usageInfo: usage_info(site_url),
		contributor: guests.length > 0 ? guests : undefined,
		about: tags.length > 0 ? tags : undefined,
		mentions: links.length > 0 ? links : undefined,
		subjectOf: transcript
	};
}

export type VideoSchemaVideo = {
	youtube_id: string;
	slug: string;
	title: string;
	description: string;
	thumbnail: string;
	published_at: DateValue;
	duration: string | null;
	view_count: number | null;
	tags: { name: string; slug: string | null }[];
};

/** A video page: the video itself, so Google can show it in video results. */
export function video_object_schema(video: VideoSchemaVideo, site_url: string): JsonLd {
	const url = `${site_url}/videos/${video.slug}`;
	const tags = video.tags.flatMap((tag) =>
		tag.slug ? [{ '@type': 'Thing', name: tag.name, url: `${site_url}/tags/${tag.slug}` }] : []
	);
	return {
		'@context': 'https://schema.org',
		'@type': 'VideoObject',
		'@id': `${url}#video`,
		url,
		name: video.title,
		description: video.description || video.title,
		thumbnailUrl: video.thumbnail,
		uploadDate: new Date(video.published_at).toISOString(),
		duration: video.duration ?? undefined,
		embedUrl: `https://www.youtube.com/embed/${video.youtube_id}`,
		contentUrl: `https://www.youtube.com/watch?v=${video.youtube_id}`,
		inLanguage: 'en',
		interactionStatistic:
			video.view_count === null
				? undefined
				: {
						'@type': 'InteractionCounter',
						interactionType: { '@type': 'WatchAction' },
						userInteractionCount: video.view_count
					},
		about: tags.length > 0 ? tags : undefined,
		publisher: publisher(site_url),
		usageInfo: usage_info(site_url)
	};
}

// An episode as a list entry or a mention: just enough to name it and find its page
export type EpisodeReference = { number: number; title: string; slug: string };

function episode_reference(episode: EpisodeReference, site_url: string): JsonLd {
	return {
		'@type': 'PodcastEpisode',
		name: episode.title,
		episodeNumber: episode.number,
		url: `${site_url}/show/${episode.number}/${episode.slug}`,
		partOfSeries: { '@id': series_id(site_url) }
	};
}

// A list that names every item stays a manageable size for the biggest topics (200+ episodes)
const MAX_LISTED_EPISODES = 50;

/** A topic page: the topic and its episodes, newest first. */
export function topic_page_schema(
	topic: { name: string; slug: string; description: string },
	episodes: readonly EpisodeReference[],
	site_url: string,
	// Every episode on the topic, when `episodes` is one page of them
	episode_count = episodes.length
): JsonLd {
	const url = `${site_url}/tags/${topic.slug}`;
	const listed = episodes.slice(0, MAX_LISTED_EPISODES);
	return {
		'@context': 'https://schema.org',
		'@type': 'CollectionPage',
		'@id': url,
		url,
		name: `${topic.name} episodes`,
		description: topic.description,
		inLanguage: 'en',
		isPartOf: { '@type': 'WebSite', '@id': `${site_url}/#website`, name: 'Syntax', url: site_url },
		about: { '@type': 'Thing', name: topic.name },
		mainEntity: {
			'@type': 'ItemList',
			numberOfItems: episode_count,
			itemListOrder: 'https://schema.org/ItemListOrderDescending',
			itemListElement: listed.map((episode, index) => ({
				'@type': 'ListItem',
				position: index + 1,
				item: episode_reference(episode, site_url)
			}))
		}
	};
}

/** A guest page: the person, where else to find them, and the episodes they were on. */
export function guest_page_schema(
	guest: SchemaGuest,
	description: string,
	episodes: readonly EpisodeReference[],
	site_url: string
): JsonLd {
	const person = guest_person(guest, site_url);
	return {
		'@context': 'https://schema.org',
		'@type': 'ProfilePage',
		'@id': person.url,
		url: person.url,
		description,
		inLanguage: 'en',
		mainEntity: {
			...person,
			'@id': `${String(person.url)}#person`,
			subjectOf: episodes.map((episode) => episode_reference(episode, site_url))
		}
	};
}

export type NewsletterSchemaIssue = {
	id: string | number;
	title: string;
	published_at: string;
	// The issue as plain text: the page shows the email in a frame, which agents can't read
	text: string;
};

/** A Snack Pack issue. */
export function newsletter_issue_schema(issue: NewsletterSchemaIssue, site_url: string): JsonLd {
	const url = `${site_url}/snackpack/${issue.id}`;
	return {
		'@context': 'https://schema.org',
		'@type': 'Article',
		'@id': `${url}#article`,
		url,
		mainEntityOfPage: url,
		headline: issue.title,
		datePublished: new Date(issue.published_at).toISOString(),
		image: `${site_url}/syntax-banner.png`,
		inLanguage: 'en',
		articleBody: issue.text,
		author: publisher(site_url),
		publisher: publisher(site_url),
		usageInfo: usage_info(site_url),
		isPartOf: { '@type': 'Periodical', name: 'Syntax Snack Pack', url: `${site_url}/snackpack` }
	};
}

/**
 * JSON for a `<script type="application/ld+json">`. `<` and `&` become JSON unicode escapes: the
 * text can never close the script element and is left untouched by Svelte's text escaping, while
 * JSON parsers decode it back to the same data.
 */
export function to_json_ld(...schemas: JsonLd[]): string {
	return JSON.stringify(schemas.length === 1 ? schemas[0] : schemas)
		.replaceAll('<', '\\u003c')
		.replaceAll('&', '\\u0026');
}
