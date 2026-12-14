// Buildshelf MCP server: stateless Streamable HTTP (JSON responses), bearer-token auth.
// Connect: claude mcp add --transport http buildshelf <origin>/api/mcp --header "Authorization: Bearer <token>"
import { BuildError } from "@/lib/builds";
import { SERVER_INSTRUCTIONS, TOOLS, toolList } from "@/lib/mcp-tools";
import { allow, clientIp } from "@/lib/ratelimit";
import { bearer, userForToken } from "@/lib/tokens";

export const maxDuration = 60;

const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];

type Msg = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> };

const ok = (id: Msg["id"], result: unknown) => ({ jsonrpc: "2.0", id, result });
const err = (id: Msg["id"], code: number, message: string) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

function origin(req: Request) {
  const h = req.headers;
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return new URL(req.url).origin;
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

function unauthorized() {
  return Response.json(err(null, -32001, "Missing or invalid Buildshelf token. Create one at /connect and pass it as 'Authorization: Bearer <token>'."), {
    status: 401,
    headers: { "WWW-Authenticate": 'Bearer realm="buildshelf"' },
  });
}

export async function POST(req: Request) {
  if (!(await allow(`mcp-ip:${await clientIp(req.headers)}`, 300, 60))) return Response.json(err(null, -32000, "Rate limited, slow down"), { status: 429 });
  const user = await userForToken(bearer(req));
  if (!user) return unauthorized();
  if (!(await allow(`mcp:${user.id}`, 120, 60))) return Response.json(err(null, -32000, "Rate limited: max 120 calls a minute"), { status: 429 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json(err(null, -32700, "Parse error"), { status: 400 });
  }
  const batch = Array.isArray(body);
  const msgs = (batch ? body : [body]) as Msg[];
  const ctx = { origin: origin(req) };

  const out = [];
  for (const m of msgs) {
    if (!m || typeof m !== "object" || typeof m.method !== "string") {
      if (m && "id" in m && !("method" in m)) continue; // a response from the client; nothing to do
      out.push(err(m?.id, -32600, "Invalid request"));
      continue;
    }
    const isNotification = m.id === undefined || m.id === null;
    if (isNotification) continue;
    switch (m.method) {
      case "initialize": {
        const asked = String(m.params?.protocolVersion ?? "");
        out.push(
          ok(m.id, {
            protocolVersion: VERSIONS.includes(asked) ? asked : VERSIONS[1],
            capabilities: { tools: { listChanged: false } },
            serverInfo: { name: "buildshelf", title: "Buildshelf", version: "1.0.0" },
            instructions: SERVER_INSTRUCTIONS,
          }),
        );
        break;
      }
      case "ping":
        out.push(ok(m.id, {}));
        break;
      case "tools/list":
        out.push(ok(m.id, { tools: toolList() }));
        break;
      case "tools/call": {
        const name = String(m.params?.name ?? "");
        const tool = TOOLS.find((t) => t.name === name);
        if (!tool) {
          out.push(err(m.id, -32602, `Unknown tool: ${name}`));
          break;
        }
        const args = (m.params?.arguments ?? {}) as Record<string, unknown>;
        try {
          const text = await tool.run(user, args, ctx);
          out.push(ok(m.id, { content: [{ type: "text", text }] }));
        } catch (e) {
          if (!(e instanceof BuildError)) console.error(`[mcp] ${name}`, e);
          const msg = e instanceof BuildError ? e.message : "Something went wrong on Buildshelf. Try again.";
          out.push(ok(m.id, { content: [{ type: "text", text: msg }], isError: true }));
        }
        break;
      }
      case "resources/list":
        out.push(ok(m.id, { resources: [] }));
        break;
      case "prompts/list":
        out.push(ok(m.id, { prompts: [] }));
        break;
      default:
        out.push(err(m.id, -32601, `Method not found: ${m.method}`));
    }
  }

  if (!out.length) return new Response(null, { status: 202 });
  return Response.json(batch ? out : out[0]);
}

// Stateless server: no server-initiated stream and no sessions to end.
const notAllowed = () => new Response(null, { status: 405, headers: { Allow: "POST" } });
export const GET = notAllowed;
export const DELETE = notAllowed;
