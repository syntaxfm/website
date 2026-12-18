import { in_order_added } from '#lib/utils/in_order_added.ts';

// The Home feed is edge cached by this shape: bump HOME_FEED_CACHE_KEY in feed.remote.ts when it
// changes. Only what the feed cards render (FeedItemPodcast, FeedByline, ShowThumbnail, FeedItemVideo,
// FeedItemNewsletter).
// Selecting whole rows sent show notes, search vectors and AI notes: 494 KB for the Home feed's
// 100 cards, 2.1 MB for the 201 on #javascript.
export const feed_card_query = {
	columns: { id: true, type: true, title: true, slug: true, published_at: true },
	with: {
		show: {
			columns: {
				number: true,
				title: true,
				slug: true,
				url: true,
				youtube_url: true,
				duration_seconds: true,
				show_type: true,
				date: true
			},
			with: {
				guests: {
					orderBy: in_order_added,
					columns: {},
					with: { guest: { columns: { name: true, github: true } } }
				},
				hosts: {
					orderBy: in_order_added,
					columns: {},
					with: { profile: { columns: { name: true, username: true } } }
				}
			}
		},
		tags: { columns: {}, with: { tag: { columns: { name: true, slug: true } } } },
		video: { columns: { id: true, duration_seconds: true, thumbnail: true } },
		newsletter_issue: { columns: { id: true, issue_number: true } }
	}
} as const;
