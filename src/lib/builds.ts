// Rules and vocabulary for builds. Shared by the web UI, server actions and the MCP server.

export const STATUSES = ["idea", "in_progress", "paused", "shipped"] as const;
export type Status = (typeof STATUSES)[number];
export const STATUS_LABEL: Record<Status, string> = { idea: "Idea", in_progress: "Building", paused: "Paused", shipped: "Shipped" };
export const isStatus = (s: unknown): s is Status => typeof s === "string" && (STATUSES as readonly string[]).includes(s);
export const statusLabel = (s: string) => (isStatus(s) ? STATUS_LABEL[s] : s);

export const VISIBILITIES = ["private", "public"] as const;
export type Visibility = (typeof VISIBILITIES)[number];

/** Suggested AI tools. Free text is allowed too; these just keep spelling consistent for filters. */
export const AI_TOOLS = ["Claude", "Claude Code", "ChatGPT", "Codex", "Cursor", "Gemini", "GitHub Copilot", "v0", "Lovable", "Bolt", "Replit", "Windsurf"];

export const MAX_SHOTS = 12;
export const LIMITS = { title: 80, tagline: 140, description: 6000, update: 2000, listItems: 12, listItem: 40, url: 500, caption: 140 };

export type BuildInput = {
  title?: string;
  tagline?: string | null;
  description?: string | null;
  status?: string;
  visibility?: string;
  madeWith?: string[];
  stack?: string[];
  tokensBurned?: number | null;
  liveUrl?: string | null;
  repoUrl?: string | null;
  artifactUrl?: string | null;
};

export class BuildError extends Error {}

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "") || null;

function url(v: unknown, field: string) {
  const s = text(v, LIMITS.url);
  if (!s) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`);
    if (u.protocol !== "https:" && u.protocol !== "http:") throw 0;
    return u.toString();
  } catch {
    throw new BuildError(`${field} must be a web link`);
  }
}

function list(v: unknown) {
  if (!Array.isArray(v)) return [];
  const out: string[] = [];
  for (const item of v) {
    const s = text(item, LIMITS.listItem);
    if (!s) continue;
    // Snap to the canonical spelling of known tools ("claude code" → "Claude Code").
    const known = AI_TOOLS.find((t) => t.toLowerCase() === s.toLowerCase());
    const val = known ?? s;
    if (!out.some((o) => o.toLowerCase() === val.toLowerCase())) out.push(val);
    if (out.length >= LIMITS.listItems) break;
  }
  return out;
}

/**
 * Validates input into Prisma data. With `partial`, fields left undefined are untouched
 * (MCP updates send only what changed); otherwise a title is required.
 */
export function buildData(input: BuildInput, partial: boolean) {
  const has = (k: keyof BuildInput) => !partial || input[k] !== undefined;
  const data: Record<string, unknown> = {};
  if (has("title")) {
    const t = text(input.title, LIMITS.title);
    if (!t) throw new BuildError("Give it a title");
    data.title = t;
  }
  if (has("tagline")) data.tagline = text(input.tagline, LIMITS.tagline);
  if (has("description")) data.description = text(input.description, LIMITS.description);
  if (input.status !== undefined) {
    if (!isStatus(input.status)) throw new BuildError(`status must be one of ${STATUSES.join(", ")}`);
    data.status = input.status;
  }
  if (input.visibility !== undefined) {
    if (input.visibility !== "private" && input.visibility !== "public") throw new BuildError("visibility must be private or public");
    data.visibility = input.visibility;
  }
  if (has("madeWith")) data.madeWith = list(input.madeWith);
  if (has("stack")) data.stack = list(input.stack);
  if (input.tokensBurned !== undefined) {
    const n = input.tokensBurned;
    if (n !== null && (!Number.isSafeInteger(n) || n < 0)) throw new BuildError("Enter a non-negative whole number of tokens");
    data.tokensBurned = n === null ? null : BigInt(n);
  }
  if (has("liveUrl")) data.liveUrl = url(input.liveUrl, "Live link");
  if (has("repoUrl")) data.repoUrl = url(input.repoUrl, "Repo link");
  if (has("artifactUrl")) data.artifactUrl = url(input.artifactUrl, "Artifact link");
  return data;
}
