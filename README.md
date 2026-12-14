# Buildshelf

A public shelf for everything you build with AI (Claude, ChatGPT, Cursor…), finished or not.
Each build has screenshots, the AI tools and stack behind it, links and a progress log.
Builds are private until published.

Buildshelf runs an **MCP server** (`/api/mcp`), so Claude can save your work for you:
connect it once, then say "save this to my Buildshelf".

**Ship or skip** (the original app) lives on as a feature: post 2–5 unfinished GitHub projects and other builders vote on the one to finish.

**Stack:** Next.js 16 (App Router, server actions) · Tailwind v4 · Prisma 6 + Postgres · cookie sessions + bcrypt · GitHub OAuth · Stripe Checkout.

## Cofounders

From My shelf, open Edit build and invite one existing builder by username. Invitations appear on the recipient’s shelf with the project title and inviter. Accepting grants edit access, including screenshots and progress updates, through the site and MCP. Published projects appear on both profiles and in Explore. Only the original owner can change visibility, invite or remove a cofounder, or delete the project. The cofounder can leave from Edit build. Changes to different fields are saved independently. If both people edit the same field, the most recent save wins.

After applying migrations, run the integration test against a local test database with `node --env-file=.env --conditions=react-server --import tsx --test tests/collaboration.test.ts`.

## Run locally

```bash
npm install
cp .env.example .env
npm run db:dev      # local Postgres via `prisma dev` (no Docker); URL already in .env.example
npm run db:migrate  # apply prisma/migrations
npm run db:seed     # design's placeholder data
npm run dev
```

`db:dev` prints the connection string; if the port differs, update `DATABASE_URL`. The local server takes one connection at a time, hence `pgbouncer=true&connection_limit=1` in the URL. If a command fails with `prepared statement "s0" already exists`, restart it: `npx prisma dev stop shiporskip && npm run db:dev`.

Demo login: `you@example.com` / `password123` (every seeded named user, e.g. `mara@example.com`, uses the same password).

With the `.env` keys left empty, everything works locally:

| Missing key | Dev fallback |
| --- | --- |
| `GITHUB_CLIENT_ID/SECRET` | "Continue with GitHub" signs in as `@you`; "Connect GitHub" lists the mock repos from the design |
| `STRIPE_SECRET_KEY` | Boosts apply instantly, no payment |
| `BLOB_READ_WRITE_TOKEN` | Images are written to `public/uploads` (dev only — not served by `next start`) |

In production (`NODE_ENV=production`) the GitHub mock is disabled, and uploads require Blob.

## Production setup

1. **Database:** in Vercel → Storage → Create Database → Neon (Postgres), connected to this project for all environments. It sets the connection env vars; don't also add an empty `DATABASE_URL` by hand.
   - The app accepts `DATABASE_URL`, `POSTGRES_PRISMA_URL` or `POSTGRES_URL` (see `src/lib/db-url.mjs`); pooled hosts get `pgbouncer=true` automatically.
   - Tables live in their own Postgres schema, `shiporskip` (kept from the old name so existing data stays put; override with `DB_SCHEMA`), so the database can be shared with other apps.
   - Vercel runs `scripts/vercel-build.mjs`: `prisma generate` → `prisma migrate deploy` over the direct URL (`DIRECT_URL`, `DATABASE_URL_UNPOOLED` or `POSTGRES_URL_NON_POOLING`) → `next build`. With no database configured it skips migrations with a warning instead of failing.
   - Schema changes: edit `schema.prisma`, run `npx prisma migrate dev --name <change>` locally, commit the migration.
2. **GitHub OAuth app:** callback `$APP_URL/api/auth/github/callback`. Scopes requested: `read:user user:email` (read-only; public repos are readable without extra scopes).
3. **Stripe:** set `STRIPE_SECRET_KEY`, add a webhook to `$APP_URL/api/stripe/webhook` for `checkout.session.completed`, set `STRIPE_WEBHOOK_SECRET`.
4. **Images:** set `BLOB_READ_WRITE_TOKEN` (Vercel Blob).
5. Set `APP_URL` to the public origin (e.g. `https://shiporskip-liart.vercel.app`). If unset on Vercel, the production domain (`VERCEL_PROJECT_PRODUCTION_URL`) is used. It must match the OAuth app's redirect URI exactly.

## Brand

Download the current SVG and PNG assets at `/brand`. Use the shared `Logo`, `Mark` and `SiteFooter` components. The interface uses Archivo with amber actions on near black. See DESIGN.md.

## Connecting Claude (MCP)

1. Log in → **Connect Claude** (`/connect`) → create a token (only its SHA-256 hash is stored).
2. Claude Code:
   ```bash
   claude mcp add --transport http --scope user buildshelf https://YOUR_DOMAIN/api/mcp --header "Authorization: Bearer bs_…"
   ```
   Claude Desktop: the `/connect` page shows a `claude_desktop_config.json` snippet using `mcp-remote`.
3. Tools: `list_builds`, `save_build` (create/update), `add_update`, `get_upload_command`, `add_screenshot`.
   - `get_upload_command` returns a `curl` command with a 30-minute upload ticket scoped to one build, so Claude uploads screenshot files from disk without base64 in the conversation.
   - The server is stateless Streamable HTTP with JSON responses (`src/app/api/mcp/route.ts`, tools in `src/lib/mcp-tools.ts`).
   - Claude on the web and ChatGPT connectors need OAuth, which isn't built yet.

Screenshot upload API (also used by the web UI): `POST /api/builds/:id/shots`, multipart `file` (repeatable), optional `caption`, `cover=1`. Auth: session cookie, a token, or an upload ticket.

## Where things live

- `src/lib/builds.ts` — build vocabulary and validation (statuses, AI tool names, limits).
- `src/lib/build-ops.ts` — build writes shared by server actions (`src/app/build-actions.ts`) and the MCP tools.
- `src/lib/build-queries.ts` — build reads; private builds are only returned to their owner.
- `src/lib/config.ts` — Ship-or-skip rules: `MIN_COMMITS`, `ineligible()`, campaign length, boost price/duration.
- `src/lib/queries.ts` — all reads. Promo codes are stripped here for anyone who hasn't voted (and isn't the owner).
- `src/app/actions.ts` — all writes (auth, vote, reason, publish, boost, commit, mark shipped). Eligibility is re-checked against GitHub on publish.
- `src/app/api/*` — GitHub OAuth, Stripe webhook, image upload.
- `src/components/AppShell.tsx` — header, sidebar, auth modal/post panel, toast, login gating (`gate()` runs the attempted action after login).

## Not built yet

- OAuth for the MCP server (Claude on the web, ChatGPT connectors).
- Server-side screenshots of a live URL (Claude currently captures them itself).
- Password reset email ("Forgot?" currently says it's unavailable).
- Notifying voters when a committed project ships.
- The prototype's ad rails (`showAds`, off in the design).

### Project metadata

The build editor accepts tech stack tags and an optional total for AI tokens burned. The total is visible wherever the build is visible. It is supplied by the builder and is independent of the access tokens used for Claude integration.

MCP clients can set `tokens_burned` in `save_build` to a non-negative integer, omit it to preserve the existing value, or send `null` to remove it. Only provide a known cumulative total for the whole build. The local database needs migration `0003_build_tokens` via `npm run db:migrate`.

The interface uses a local SVG sprite in `public/tech.svg` from [Simple Icons](https://simpleicons.org) under CC0-1.0, version 16.32.0 with the OpenAI and Slack paths from 13.21.0. Brand marks belong to their respective owners.
