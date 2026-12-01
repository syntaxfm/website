// Share (OG) images: a screenshot of the /og/[show_number_or_title] page, taken with Cloudflare's
// browser (Browser Rendering) and kept in R2. Each image is keyed by a hash of what it shows, so it
// renders once, and a changed title or guest list gets a new image on its own.
import { and, eq } from 'drizzle-orm';
import { in_order_added } from '#lib/utils/in_order_added.ts';
import { parse_show_number } from '#lib/utils/parse_show_number.ts';
import { getRequestEvent } from '$app/server';
import { released_show_clause } from '$server/content/released';
import { db } from '$server/db/client';
import { show } from '$server/db/schema';
import { edge_cached } from '$server/edge_cache';
import { with_headless_page } from '$server/headless_browser';
import { add_timing } from '$server/server_timing';

// Part of every stored image's key. Bump it when ShowOg.svelte's look changes, so stored images
// are rendered again. 3: white text whatever the viewer's color scheme.
const OG_DESIGN_VERSION = 3;
const WIDTH = 1200;
const HEIGHT = 630;
// ShowOg.svelte adds this class once the title has been fitted
const READY_SELECTOR = '.finish-sizing-text';

/** Everything ShowOg.svelte draws for a show. Null until the show is released. */
export async function load_og_show(show_number: number) {
	const og_show = await db.query.show.findFirst({
		columns: { number: true, title: true, date: true },
		where: and(eq(show.number, show_number), released_show_clause()),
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
	});
	return og_show ?? null;
}

async function sha256_hex(text: string) {
	const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
	return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

// The R2 key for a show number or a page title, or null for a show that doesn't exist
export async function og_image_key(show_number_or_title: string): Promise<string | null> {
	const show_number = parse_show_number(show_number_or_title);
	if (show_number !== null) {
		const og_show = await edge_cached(
			`og-show-${show_number}`,
			{ fresh_seconds: 60 * 5, stale_seconds: 60 * 60 * 24 },
			() => load_og_show(show_number)
		);
		if (!og_show) return null;
		const show_hash = await sha256_hex(JSON.stringify(og_show));
		return `v${OG_DESIGN_VERSION}/shows/${show_number}-${show_hash.slice(0, 16)}.jpg`;
	}
	return `v${OG_DESIGN_VERSION}/pages/${(await sha256_hex(show_number_or_title)).slice(0, 32)}.jpg`;
}

function render_og_image(page_url: string): Promise<Uint8Array> {
	return with_headless_page(async (page) => {
		await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });
		await page.goto(page_url);
		await page.waitForSelector(READY_SELECTOR, { timeout: 10_000 });
		return new Uint8Array(await page.screenshot({ type: 'jpeg' }));
	});
}

// The stored image if there is one; otherwise render it, store it, and return it
export async function get_og_image(key: string, page_url: string): Promise<Uint8Array> {
	const event = getRequestEvent();
	const bucket = event.platform?.env.OG_IMAGES;

	const stored = await bucket?.get(key);
	if (stored) {
		add_timing(event, 'og-stored', 0);
		return new Uint8Array(await stored.arrayBuffer());
	}

	const start = performance.now();
	const image = await render_og_image(page_url);
	add_timing(event, 'og-render', performance.now() - start);

	if (bucket) {
		const saved = bucket
			.put(key, image, { httpMetadata: { contentType: 'image/jpeg' } })
			.catch((save_error: unknown) => console.error(`Could not store OG image ${key}`, save_error));
		event.platform?.ctx?.waitUntil(saved);
	}
	return image;
}
