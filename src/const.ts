// * Constant variables
// Things that won't be reassigned, although maybe more org needed here eventually

export const DAYS_OF_WEEK_TYPES: { [key: number]: 'HASTY' | 'TASTY' | 'SUPPER' | 'SPECIAL' } = {
	1: 'HASTY', // Monday
	3: 'TASTY', // Wednesday
	5: 'SUPPER' // Friday
};

export const CURRENT_YEAR = new Date().getFullYear();

// Development: where Sentry sends errors, traces and logs when SENTRY_SPOTLIGHT isn't set. The dev
// server starts a Spotlight receiver here (vite/spotlight_receiver.ts); view it at local.sentry.dev.
export const SPOTLIGHT_URL = 'http://localhost:8969/stream';

// PUBLIC_URL of the live site. Betas and previews don't get crawled or counted in analytics.
export const PRODUCTION_HOST = 'syntax.fm';

export const SITE_DESCRIPTION =
	'Syntax is the web dev and AI engineering podcast with Wes Bos, Scott Tolinski, and CJ Reynolds: JavaScript, TypeScript, CSS, coding agents, and tooling.';

// The podcast's RSS feed, hosted by Megaphone
export const PODCAST_FEED_URL = 'https://feed.syntax.fm';

export const PODCAST_LINKS = [
	{
		href: PODCAST_FEED_URL,
		text: 'RSS'
	},
	{
		href: 'https://open.spotify.com/show/4kYCRYJ3yK5DQbP5tbfZby?si=bOe7-kl6RnOHapMsVnFWgw',
		text: 'Spotify'
	},
	{
		href: 'https://itunes.apple.com/ca/podcast/syntax-tasty-web-development-treats/id1253186678?mt=2',
		text: 'Apple Podcasts'
	},
	{
		href: 'https://www.youtube.com/@syntaxfm',
		text: 'YouTube'
	},
	{
		href: 'https://overcast.fm/itunes1253186678/syntax-tasty-web-development-treats',
		text: 'Overcast'
	},
	{
		href: 'https://pca.st/fmx9',
		text: 'PocketCasts'
	},
	{
		href: 'https://music.amazon.com/podcasts/3f16a46b-6281-4fc7-99de-380fbeb6d970/syntax---tasty-web-development-treats',
		text: 'Amazon Music'
	}
];

// AI & Transcripts
export const PER_PAGE = 10;

// Youtube
export const YOUTUBE_CHANNEL_ID = 'UCyU5wkjgQYGRB0hIHMwm2Sg';
// Every public upload on the channel, newest first
export const YOUTUBE_UPLOADS_PLAYLIST_ID = YOUTUBE_CHANNEL_ID.replace(/^UC/, 'UU');
