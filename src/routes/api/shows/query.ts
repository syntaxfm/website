import { in_order_added } from '#lib/utils/in_order_added.ts';
import { desc } from 'drizzle-orm';
import { show as shows } from '$server/db/schema';
import { released_show_clause } from '$server/content/released';

// A function, not a constant: `db` is per request on Cloudflare, so a query built at module load
// fails there
export const shows_api_query = () => ({
	// The full-text index: 3 MB of the list, and nothing a reader can use
	columns: { search_vector: false } as const,
	orderBy: desc(shows.number),
	with: {
		guests: {
			orderBy: in_order_added,
			columns: { guest_id: true },
			with: {
				guest: {
					columns: {
						github: true,
						name: true
					}
				}
			}
		}
	},
	where: released_show_clause()
});
