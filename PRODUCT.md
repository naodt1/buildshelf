# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

A community of builders who make things with AI tools (Claude, Claude Code, ChatGPT, Cursor, v0 and similar). They build far more than they publish: prototypes, tools and experiments end up buried in old chats and folders. They come to keep a public shelf of what they've made, finished or not, and to browse what other builders made.

Visitors browse Explore and profiles to see what people are building with AI, which tools they used, and what the result looks like.

## Product Purpose

Buildshelf is a public library of things built with AI. Each build has screenshots, its status (idea, building, paused, shipped), the AI tools and stack behind it, links (live, repo, artifact or chat link), a description and a progress log. Success means builders keep their shelves current without effort, and Explore becomes a place people browse for inspiration.

## Positioning

Builds arrive from inside the AI tool itself: Buildshelf runs an MCP server, so a builder tells Claude "save this to my Buildshelf" and Claude writes the description, lists the stack, uploads screenshots it captured, and logs what changed. Unfinished work is welcome; the shelf shows the whole spectrum, not just polished launches.

## Operating Context

- Builders connect Claude Code or Claude Desktop once with a personal token (`/connect`), then save from a coding session.
- Builds are private by default and published with one action (button or "publish it" to Claude).
- Each build and profile is shared by link; link previews (OG images) matter.
- Ship or Skip is a secondary feature: a builder posts 2–5 unfinished GitHub projects and others vote on which one to finish, with optional reasons, a $9 boost, and promo codes revealed to voters.

## Capabilities and Constraints

- Next.js 16 App Router, Tailwind v4, Prisma + Postgres on Vercel; images in Vercel Blob.
- Routes: `/` landing, `/explore`, `/shelf` (owner), `/shelf/new`, `/shelf/[id]` (edit), `/b/[id]` build page, `/u/[handle]` profile, `/connect`, and Ship-or-Skip routes `/feed`, `/c/[id]`, `/leaderboards`, `/me`, plus `/about`.
- MCP tools: list_builds, save_build, add_update, get_upload_command, add_screenshot.
- Undecided: OAuth for Claude on the web and ChatGPT connectors (not built); server-side URL screenshots (not built).

## Brand Commitments

- Name: Buildshelf (wordmark currently lowercase `buildshelf`). The mark is three books on a shelf.
- Voice: plain, direct, builder-to-builder; short sentences; no hype.
- Visual direction: black and amber, short copy, tactile animated shelves featuring public builds, and clear hover and focus feedback.

## Evidence on Hand

- Seed data only (`prisma/seed.ts`): demo builders and builds. No real users, testimonials, metrics or press yet; do not fabricate any.

## Product Principles

1. The builds are the content: screenshots and titles lead, chrome recedes.
2. Unfinished is welcome: status is shown honestly, never as failure.
3. Saving must cost nothing: the Claude flow is the primary path, forms are the fallback.
4. Private until published: never surprise a builder by exposing work.
5. Ship or Skip supports the shelf; it never competes with it for attention.
