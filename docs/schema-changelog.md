# Schema Changelog

This file tracks all schema changes made during and after the PostgreSQL migration. How to make a
change: [`schema-workflow.md`](./schema-workflow.md).

Production is never migrated by local tooling, builds, or deploys. Each entry's **Deployment Notes**
say when a maintainer applies its migration to production relative to the app deploy. The
**Status** line records what was known when the entry was written; check production itself before
relying on it.

## Format

```markdown
## YYYY-MM-DD - Change Title

**Type**: Additive | Breaking | Index | Constraint
**Status**: ✅ Applied | 🚧 In Progress | ⏸️ Deferred
**Affects**: Table names

### Changes
- Description of changes

### Migration Script Changes
- Changes made to direct-db-migration.js (if any)

### Application Code Changes
- Files/features affected

### Rollback Plan
- How to undo if needed

### Deployment Notes
- Any special considerations
```

---

## 2026-12-18 - Episode video length

**Type**: Additive
**Status**: ⏸️ Not yet applied to production
**Affects**: shows

### Changes
- `0014_show_duration_seconds`: nullable `shows.duration_seconds`, the episode video's length in seconds

### Migration Script Changes
- None

### Application Code Changes
- The hourly YouTube video sync (`src/server/video/video_sync.ts`) copies each episode video's length
  onto its Show, matched by `youtube_url`; existing episodes fill in on the first run after deploy
- Episode and video thumbnails (feed cards, Most Popular, related, /videos) show a duration chip

### Rollback Plan
- `ALTER TABLE shows DROP COLUMN duration_seconds`, then deploy the previous code

### Deployment Notes
- Apply 0014 before the deploy: the new code reads and writes the column

---

## 2026-11-24 - Draft episodes without a number or audio

**Type**: Constraint (relaxed)
**Status**: ✅ Applied to production 2026-11-25 with psql, before the deploy (backup `db_exports/prod-pre-0013-episode-drafts-20261125.dump`, shows table)
**Affects**: shows

### Changes
- `0013_episode_drafts`: `shows.number`, `shows.url` and `shows.md_file` may be null, so a draft episode
  can exist before its number and audio are known (Syntax Buddy sends it when the edit is done)
- Publishing (now or scheduled) still needs both: `src/server/shows/episode_publishing.ts` refuses it on
  every path (editor, bulk status, content editor, MCP, the publish cron)

### Migration Script Changes
- None

### Application Code Changes
- "Released" means published and dated now or earlier (`released.ts`); it used to be the date alone,
  which would have shown a draft the day it was made
- The episode editor is `/admin/content/podcast/[content id]`; the number is editable and may be blank
  on a draft
- MCP: `create_show` takes no number or audio for a draft; `update_show` names a Show by `content_id`
  or `show_number`, sets `new_show_number` and `host_ids`; new `search_hosts`

### Rollback Plan
- Only while no row has a null: `ALTER TABLE shows ALTER COLUMN number SET NOT NULL` (and `url`,
  `md_file`), then deploy the previous code

### Deployment Notes
- Apply 0013 before the deploy: the new code writes nulls for numberless drafts. Relaxing NOT NULL
  doesn't affect the running code

---

## 2026-11-24 - Guests, hosts, transcripts and AI notes link by content id

**Type**: Additive (0011), then Breaking (0012)
**Status**: ✅ Applied to production 2026-11-24: 0011, backfill (twice), deploy, then 0012
(backups `db_exports/prod-pre-0011-content-links-20261124.dump`,
`db_exports/prod-pre-0012-drop-show-links-20261124.dump`)
**Affects**: content_guests, content_hosts (new), transcripts, ai_show_notes, show_guests and
show_to_profile (dropped by 0012)

### Changes
- `0011_content_links` (additive): new `content_guests` and `content_hosts` tables keyed by
  `content_id`, with a `position` for order; `ai_show_notes.content_id`; `ai_show_notes.show_number`
  becomes optional
- `0012_drop_show_links` (breaking): drops `show_guests`, `show_to_profile`,
  `transcripts.show_number` and `ai_show_notes.show_number`
- Why: [ADR-0008](./adr/0008-link-by-content-id.md)

### Migration Script Changes
- `scripts/backfill-content-links.sql` copied the old links onto content ids (deleted after 0012 ran)
- `scripts/direct-db-migration.js` writes the v2 MySQL links onto content ids

### Application Code Changes
- Relations, writes and joins use content ids (episode editor, Markdown and MySQL importers, Grok
  transcripts, AI notes, guest pages, sitemap, tag pages, API)
- Renumbering an episode changes only `shows.number` and `shows.id`

### Rollback Plan
- Before 0012: deploy the previous code; the old links are untouched
- After 0012: recreate the old tables from the new ones (the local rehearsal did this in one
  transaction)

### Deployment Notes
Order matters. If the new code runs before the backfill, every episode looks untranscribed and the
transcript cron starts paying Grok again.
1. Apply 0011 to production
2. Run the backfill: every count it prints should be 0
3. Deploy the code (commit with 0011)
4. Run the backfill again right away, to catch anything the old code wrote in between
5. Apply 0012 (its own commit), then delete `scripts/backfill-content-links.sql`

---

## 2026-11-15 - SEO snapshots

**Type**: Additive
**Status**: ✅ Applied (production 2026-11-16, with psql; backup `db_exports/prod-pre-0005-tag-cleanup-20261116.dump`)
**Affects**: `seo_snapshots` (new)

### Changes
- `0005_seo_snapshots` adds `seo_snapshots`: one row per SEO snapshot taken from `/admin/seo`, with
  its Firecrawl credit cost, the normalized report (`jsonb`) and any failed calls (`jsonb`).

### Application Code Changes
- `src/server/seo_tracker/` takes and compares snapshots; `/admin/seo` shows them.

### Rollback Plan
- `DROP TABLE seo_snapshots;` loses only snapshot history.

### Deployment Notes
- Apply before the app deploy that ships `/admin/seo`; the page queries the table on load.
- Taking snapshots also needs `FIRECRAWL_API_KEY` on the Worker. Without it the page shows saved
  snapshots and its button is disabled.

---

## 2026-11-14 - Snack Pack issues as content

**Type**: Additive
**Status**: ✅ Applied (production 2026-11-15, before deploy)
**Affects**: `newsletter_issues` (new), `content` (new `NEWSLETTER` rows)

### Changes
- New `newsletter_issues` table (migration `0004_newsletter_issues`): `id` (Kit's broadcast id, text
  primary key), `issue_number`, `content_id` (unique, cascades from `content`).
- Each Snack Pack issue gets a `content` row: type `NEWSLETTER`, slug `snack-pack-<kit id>`,
  following ADR-0004.

### Migration Script Changes
- None. Rows are filled by the app, not the migration: `src/server/newsletter/issues.ts` copies
  issues from Kit on first read and whenever the copy is older than 6 hours.

### Application Code Changes
- `/snackpack` and `sitemap.xml` read issues from Postgres instead of Kit.
- The home feed shows Snack Pack issues (`FeedItemNewsletter.svelte`) and only `PUBLISHED`
  content. The most-popular sidebar ranks `PODCAST` content only.

### Rollback Plan
- `DROP TABLE newsletter_issues; DELETE FROM content WHERE type = 'NEWSLETTER';`, then deploy the
  previous app version.

### Deployment Notes
- Apply the migration to production **before** deploying this app version: the new code queries
  `newsletter_issues` on `/snackpack`, `sitemap.xml` and the home feed.
- The first request after deploy waits ~1.5 s on Kit once while the table fills.

---

## 2026-09-23 - Reconcile pushed schema

**Type**: Constraint (history reconciliation)
**Status**: Migration committed; production state not recorded here
**Affects**: `articles`; migration snapshot for `content`, `articles`, `tags`, `content_tags`, `search_vector` columns and indexes

### Changes
- `0003_reconcile_pushed_schema`'s snapshot records the content model, search vectors, and indexes that reached production through `drizzle-kit push` without a migration.
- Its SQL only renames `articles_author_id_users_id_fk` to `articles_author_id_profiles_id_fk`, the one difference a post-0002 database still had.

### Migration Script Changes
- `direct-db-migration.js` gained `--mode=insert-missing` and reads `MYSQL_DATABASE_URL` / `POSTGRES_DATABASE_URL` explicitly.

### Rollback Plan
- Rename the constraint back. The snapshot change has no database effect.

### Deployment Notes
- Applies after `0002_syntax_auth`. Local copies get it from `pnpm preheat` / `pnpm db:pull`.
- Don't use `drizzle-kit push` on shared databases again; see [`schema-workflow.md`](./schema-workflow.md).

---

## 2026-07-24 - Central Syntax Auth profile split

**Type**: Breaking
**Status**: Pending deployment
**Affects**: `users`, `user_roles`, `show_to_user`, `sessions`

### Changes
- Renamed the local editorial `users` table to `profiles` and added a unique nullable `central_user_id` mapping.
- Renamed role and Show Host joins to profile terminology while preserving existing UUID relationships.
- Removed the app-local `sessions` table; central Better Auth is the only session authority.
- Backfilled the currently available central identity by audited GitHub account ID.

### Application Code Changes
- Authentication now forwards the shared cookie to `auth.syntax.fm` and resolves app roles through the Profile mapping.
- Local GitHub OAuth, callback, access-token cookie, and session code were removed.

### Rollback Plan
- Restore the previous application before applying this migration. After migration, table renames can be reversed, but deleted local sessions are intentionally not recoverable.

### Deployment Notes
- Apply `drizzle/pg-migrations/0002_syntax_auth.sql` before deploying the application.
- Map additional central User IDs to Profiles before those Users need website roles.

---

## 2025-11-02 - Initial PostgreSQL Schema

**Type**: Migration
**Status**: ✅ Applied
**Affects**: All tables

### Changes
- Migrated from MySQL to PostgreSQL-optimized schema
- Kept `show.id`, `video.id`, `playlist.id` as `text` (not UUID) to support custom ID formats
- Changed arbitrary `varchar` limits to `text` for flexibility
- Added `search_vector` columns to `shows` and `guests` for full-text search
- Added `pg_migrated_at` timestamps to transcript tables for incremental sync
- Added GIN indexes for full-text search
- Added expression index on `LOWER(guests.name)` for case-insensitive search
- Added partial index on `user_submissions` for pending status
- Removed CHECK constraints (edge cases in real data: episode 0, zero-duration words)

### Migration Script
- Created `scripts/direct-db-migration.js` for repeatable MySQL → PostgreSQL sync
- Supports flags: `--skip-transcripts`, `--transcripts-only`, `--incremental`, `--mode=upsert/refresh`
- Automatic search vector generation during migration
- State tracking in `scripts/migration-state.json`

### Files
- Schema: `src/server/db/schema.ts`
- Relations: `src/server/db/relations.ts`
- Client: `src/server/db/client.ts`
- Types: `src/server/db/types.ts`

### Documentation
- `docs/archive/postgres-migration-guide.md` — Complete migration guide (archived)
- [ADR-0002](./adr/0002-text-ids-not-uuids.md), [ADR-0003](./adr/0003-no-check-constraints.md) — Key pragmatic decisions

### Deployment Notes
- At the time: MySQL remained primary during the transition, and PostgreSQL was synced with the migration script. The cutover has since completed; Postgres is primary.
- Production's schema was built by the migration script, not by replaying migrations, so it has no migration history for `0000`/`0001`; see [ADR-0001](./adr/0001-drizzle-postgres-over-prisma-mysql.md).

---

## Template for Future Changes

## YYYY-MM-DD - Change Title

**Type**: Additive
**Status**: 🚧 In Progress
**Affects**: table_name

### Changes
-

### Migration Script Changes
-

### Application Code Changes
-

### Rollback Plan
-

### Deployment Notes
-

---

## Tips

- **Always add status emoji**: ✅ ✓ (applied), 🚧 (in progress), ⏸️ (deferred), ❌ (failed/reverted)
- **Link to PRs**: Add GitHub PR links for code review context
- **Note breaking changes**: Clearly mark anything that breaks backwards compatibility
- **Update regularly**: Don't let this get stale - update as you make changes
