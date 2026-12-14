import "server-only";
import type { User } from "@prisma/client";
import { addShot, logUpdate, editableBuild, saveBuild } from "./build-ops";
import { AI_TOOLS, BuildError, LIMITS, STATUSES, type BuildInput } from "./builds";
import { onShelf } from "./collaboration";
import { db } from "./db";
import { createApiToken, sweepTickets } from "./tokens";

export const SERVER_INSTRUCTIONS = `Buildshelf is the user's public library of things they build with AI (finished or not).
When the user asks to save, add, update or log a project on their shelf / Buildshelf:
1. Call list_builds to see if this project is already there. Update it (pass its id to save_build) instead of creating a duplicate.
2. Call save_build with what you know: a short title, a one-line tagline, a description of what it does and how it works (markdown: short paragraphs, "- " bullets), its status, the AI tools used to build it (made_with, e.g. "Claude Code") and the stack (frameworks, APIs, databases, MCP servers). Include links you know of (live_url, repo_url, artifact_url).
3. Screenshots: if you can capture the running app (browser or simulator screenshot tools, or a screenshot command), save PNG/JPG files and upload them. Preferred: call get_upload_command and run the curl command it returns with the file path(s). Alternative for small images: add_screenshot with base64 data. Put the best overview shot first (cover: true).
4. Call add_update with a short summary of what changed in this session.
Builds are private unless the user asks to publish/make public; then set visibility "public". Never publish without being asked. For cofounder builds, omit visibility. Only the owner can publish. Reply with the build's link when done.`;

type Json = Record<string, unknown>;
type Tool = {
  name: string;
  title: string;
  description: string;
  inputSchema: Json;
  annotations?: Json;
  run: (user: User, args: Json, ctx: { origin: string }) => Promise<string>;
};

const str = (description: string, extra: Json = {}) => ({ type: "string", description, ...extra });
const strList = (description: string) => ({ type: "array", items: { type: "string" }, description });

const buildUrl = (origin: string, id: string) => `${origin}/b/${id}`;

function inputFrom(a: Json): BuildInput {
  const out: BuildInput = {};
  const map: [string, keyof BuildInput][] = [
    ["title", "title"], ["tagline", "tagline"], ["description", "description"], ["status", "status"], ["visibility", "visibility"],
    ["made_with", "madeWith"], ["stack", "stack"], ["tokens_burned", "tokensBurned"], ["live_url", "liveUrl"], ["repo_url", "repoUrl"], ["artifact_url", "artifactUrl"],
  ];
  for (const [k, f] of map) if (a[k] !== undefined) (out as Json)[f] = a[k];
  return out;
}

const idArg = (a: Json, key = "build_id") => {
  const v = a[key];
  if (typeof v !== "string" || !v) throw new BuildError(`${key} is required (get it from list_builds)`);
  return v;
};

export const TOOLS: Tool[] = [
  {
    name: "list_builds",
    title: "List my builds",
    description: "Lists the builds on the user's Buildshelf (id, title, status, visibility, link). Call this before save_build to avoid duplicates.",
    inputSchema: { type: "object", properties: { query: str("Optional text to filter titles by") } },
    annotations: { readOnlyHint: true },
    async run(user, a, { origin }) {
      const q = typeof a.query === "string" ? a.query.trim() : "";
      const rows = await db.build.findMany({
        where: { ...onShelf(user.id), ...(q ? { title: { contains: q, mode: "insensitive" } } : {}) },
        orderBy: { updatedAt: "desc" },
        take: 100,
        select: { id: true, userId: true, title: true, tagline: true, status: true, visibility: true, tokensBurned: true, updatedAt: true, _count: { select: { shots: true } } },
      });
      if (!rows.length) return q ? `No builds matching "${q}".` : "The shelf is empty. Use save_build to add the first one.";
      return JSON.stringify(
        rows.map((b) => ({ id: b.id, role: b.userId === user.id ? "owner" : "cofounder", title: b.title, tagline: b.tagline, status: b.status, visibility: b.visibility, tokens_burned: b.tokensBurned == null ? null : Number(b.tokensBurned), screenshots: b._count.shots, updated: b.updatedAt.toISOString(), url: buildUrl(origin, b.id) })),
        null,
        1,
      );
    },
  },
  {
    name: "save_build",
    title: "Save a build",
    description: "Creates a build on the user's shelf, or updates one when `id` is given (only the fields you pass change). Returns the build id and link.",
    inputSchema: {
      type: "object",
      properties: {
        id: str("Existing build id to update. Omit to create a new build."),
        title: str(`Short name of the project (max ${LIMITS.title} chars). Required when creating.`),
        tagline: str(`One line on what it is (max ${LIMITS.tagline} chars)`),
        description: str("What it does, how it works, what's next. Markdown: paragraphs, '- ' bullets, **bold**, `code`, '## ' headings."),
        status: { type: "string", enum: [...STATUSES], description: "idea, in_progress (default), paused or shipped" },
        visibility: { type: "string", enum: ["private", "public"], description: "Defaults to private. Only set public when the user asks to publish." },
        made_with: strList(`AI tools used to build it, e.g. ${AI_TOOLS.slice(0, 5).join(", ")}`),
        stack: strList("Frameworks, languages, APIs, databases, MCP servers"),
        tokens_burned: {
          type: ["integer", "null"], minimum: 0, maximum: Number.MAX_SAFE_INTEGER,
          description: "Optional cumulative AI token count for this project, visible with the build. Only supply a known total when requested. Never estimate or use just the current session. Omit to keep the value, null to clear.",
        },
        live_url: str("Where it runs"),
        repo_url: str("Source repository"),
        artifact_url: str("Claude artifact or ChatGPT share link"),
      },
    },
    async run(user, a, { origin }) {
      const id = typeof a.id === "string" && a.id ? a.id : undefined;
      const b = await saveBuild(user.id, inputFrom(a), id);
      return JSON.stringify({ id: b.id, title: b.title, status: b.status, visibility: b.visibility, url: buildUrl(origin, b.id), next: "Add screenshots (get_upload_command) and an update (add_update)." });
    },
  },
  {
    name: "add_update",
    title: "Log progress",
    description: "Adds a progress entry to a build's log, e.g. what changed in this session. Shown on the build page, newest first.",
    inputSchema: { type: "object", properties: { build_id: str("Build id"), body: str(`What changed (max ${LIMITS.update} chars, markdown ok)`) }, required: ["build_id", "body"] },
    async run(user, a, { origin }) {
      const id = idArg(a);
      await logUpdate(user.id, id, String(a.body ?? ""));
      return `Logged. ${buildUrl(origin, id)}`;
    },
  },
  {
    name: "get_upload_command",
    title: "Get screenshot upload command",
    description:
      "Returns a ready-to-run curl command (valid 30 minutes) that uploads screenshot files from disk to a build. Best way to attach screenshots: no base64 needed. Replace the example path(s) with the real file path(s); repeat -F file=@... for several files.",
    inputSchema: { type: "object", properties: { build_id: str("Build id") }, required: ["build_id"] },
    async run(user, a, { origin }) {
      const id = idArg(a);
      await editableBuild(user.id, id);
      await sweepTickets();
      const { token } = await createApiToken(user.id, "Upload ticket", { scope: `upload:${id}`, ttlMs: 30 * 60_000 });
      return [
        `curl -sS -X POST "${origin}/api/builds/${id}/shots" -H "Authorization: Bearer ${token}" -F "file=@/path/to/screenshot.png"`,
        "",
        'Replace the path with the real file. Repeat -F "file=@..." for more files. Optional: -F "caption=..." (single file only), -F cover=1 to make the first file the cover. PNG, JPG, WebP or GIF, max 4 MB each, 12 per build.',
      ].join("\n");
    },
  },
  {
    name: "add_screenshot",
    title: "Add a screenshot (base64)",
    description: "Attaches one screenshot given as base64 data. Prefer get_upload_command for files on disk; use this for small images you already hold in memory.",
    inputSchema: {
      type: "object",
      properties: {
        build_id: str("Build id"),
        image_base64: str("PNG, JPG, WebP or GIF bytes, base64-encoded (a data: URL prefix is fine). Max 4 MB decoded."),
        caption: str("Optional caption"),
        cover: { type: "boolean", description: "Make this the cover image" },
      },
      required: ["build_id", "image_base64"],
    },
    async run(user, a, { origin }) {
      const id = idArg(a);
      const raw = String(a.image_base64 ?? "").replace(/^data:[^,]*,/, "").replace(/\s/g, "");
      if (!raw) throw new BuildError("image_base64 is empty");
      const shot = await addShot(user.id, id, Buffer.from(raw, "base64"), { caption: typeof a.caption === "string" ? a.caption : null, cover: a.cover === true });
      return `Added screenshot ${shot.id}. ${buildUrl(origin, id)}`;
    },
  },
];

export const toolList = () => TOOLS.map(({ name, title, description, inputSchema, annotations }) => ({ name, title, description, inputSchema, ...(annotations ? { annotations } : {}) }));
