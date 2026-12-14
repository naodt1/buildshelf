"use client";

import { useState, useTransition } from "react";
import { createToken, revokeToken } from "@/app/build-actions";
import { agoShort } from "@/lib/format";
import { useApp } from "./AppContext";
import { ArrowRight, Copy, Lock, Monitor, Terminal, Vote } from "./icons";

type Token = { id: string; name: string; prefix: string; lastUsedAt: Date | null; createdAt: Date };
const clients = ["Claude Code", "Claude Desktop"] as const;

export function ConnectPanel({ origin, tokens }: { origin: string; tokens: Token[] }) {
  const { toast, user, openAuth } = useApp();
  const [busy, start] = useTransition();
  const [token, setToken] = useState<string | null>(null);
  const [client, setClient] = useState<typeof clients[number]>("Claude Code");
  const [name, setName] = useState("");
  const endpoint = `${origin}/api/mcp`;
  const isCode = client === "Claude Code";

  const make = () => {
    if (!user) return openAuth("login");
    start(async () => {
      try {
        const r = await createToken(name.trim() || client);
        if ("token" in r) setToken(r.token);
        else toast(r.error);
      } catch {
        toast("Couldn’t create a token. Check your connection and try again.");
      }
    });
  };

  function revoke(t: Token) {
    if (!confirm(`Revoke “${t.name}”? Anything using it stops working.`)) return;
    start(async () => {
      try {
        const result = await revokeToken(t.id);
        if (result.error) return toast(result.error);
        if (token?.startsWith(t.prefix)) setToken(null);
        toast("Token revoked");
      } catch {
        toast("Couldn’t revoke the token. Try again.");
      }
    });
  }

  const command = (secret: string) => isCode
    ? `claude mcp add --transport http --scope user buildshelf ${endpoint} --header "Authorization: Bearer ${secret}"`
    : JSON.stringify({ mcpServers: { buildshelf: {
        command: "npx", args: ["-y", "mcp-remote", endpoint, "--header", "Authorization:${AUTH}"], env: { AUTH: `Bearer ${secret}` },
      } } }, null, 2);

  return (
    <>
      <div role="group" aria-label="Claude app" className="mb-7 flex gap-6 border-b border-border sm:mb-9 sm:gap-8">
        {clients.map((app, i) => {
          const Icon = i ? Monitor : Terminal;
          return (
            <button key={app} aria-pressed={client === app} onClick={() => setClient(app)}
              className="-mb-px flex items-center gap-2 border-b-2 border-transparent py-3 text-sm font-semibold text-muted-2 hover:text-foreground aria-pressed:border-accent aria-pressed:text-accent sm:text-base">
              <Icon size={17} />{app}
            </button>
          );
        })}
      </div>
      <ol>
        <Step n={1} title={token ? "Token ready" : "Create an access token"} done={!!token}>
          {token ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-2">
              <span>Copy it before leaving. The setup below includes it.</span>
              <CopyButton text={token} label="Copy token" />
            </div>
          ) : user ? (
            <form onSubmit={e => { e.preventDefault(); make(); }} className="flex flex-wrap gap-2">
              <input value={name} onChange={e => setName(e.target.value)} placeholder={client} maxLength={60}
                aria-label="Token name" className="min-w-0 flex-1 basis-44 rounded-lg border border-outline bg-card px-3 py-2 focus:border-accent sm:max-w-72" />
              <button disabled={busy} className="rounded-lg bg-accent px-4 py-2.5 text-[15px] font-semibold text-ink disabled:opacity-60">
                {busy ? "Working…" : "Create token"}
              </button>
            </form>
          ) : (
            <button onClick={make} className="group inline-flex items-center gap-3 rounded-lg bg-accent px-4 py-2.5 text-[15px] font-bold text-ink">
              Log in to connect <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
            </button>
          )}
        </Step>
        <Step n={2} title={isCode ? "Run in your terminal" : "Update your desktop config"}>
          {!isCode && <p className="mb-3 text-sm text-muted-2">In Settings → Developer → Edit Config, merge this into <code className="break-all">claude_desktop_config.json</code>. Restart Claude Desktop. Requires Node.js.</p>}
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between gap-2 border-b border-divider px-4 py-1.5 text-sm text-muted-2">
              <span className="flex items-center gap-2">{isCode ? <Terminal /> : <Monitor />}{isCode ? "Terminal" : "JSON"}</span>
              <CopyButton key={client + Boolean(token)} text={command(token ?? "YOUR_TOKEN")} label={token ? "Copy" : "Copy template"} />
            </div>
            <pre className="max-h-64 overflow-auto bg-[#121213] p-4 font-mono text-[13px] leading-6 whitespace-pre-wrap text-board-text [overflow-wrap:anywhere] sm:text-sm">
              {isCode && <span aria-hidden className="text-accent select-none">$ </span>}
              {command(token ? "••••••••" : "YOUR_TOKEN")}
            </pre>
          </div>
        </Step>
        <Step n={3} title="Ask Claude to save your project">
          <div className="flex items-center justify-between gap-4 text-[15px] text-muted">
            <p>“Save this project to my Buildshelf with screenshots.”</p>
            <CopyButton text="Save this project to my Buildshelf with screenshots." label="Copy prompt" compact />
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-3"><Lock size={14} /> Private until you publish.</p>
        </Step>
      </ol>
      {tokens.length > 0 && (
        <section className="mt-9 border-t border-border pt-6">
          <h2 className="mb-2 text-lg font-bold">Access tokens</h2>
          {tokens.map(t => (
            <div key={t.id} className="flex items-center gap-3 border-b border-divider py-3 text-sm">
              <span className="min-w-0 flex-1 truncate font-semibold">{t.name}</span>
              <code className="text-[13px] text-muted-2">{t.prefix}…</code>
              <span className="hidden text-muted-3 sm:inline">{t.lastUsedAt ? `Used ${agoShort(t.lastUsedAt)} ago` : "Unused"}</span>
              <button disabled={busy} onClick={() => revoke(t)} className="py-2 text-urgent hover:underline">Revoke</button>
            </div>
          ))}
        </section>
      )}
    </>
  );
}

function Step({ n, title, children, done }: { n: number; title: string; children: React.ReactNode; done?: boolean }) {
  return (
    <li className="relative grid grid-cols-[28px_minmax(0,1fr)] gap-3 pb-8 last:pb-0 sm:gap-5">
      {n < 3 && <span aria-hidden className="absolute top-9 bottom-2 left-3.5 w-px bg-border" />}
      <span aria-hidden className={`grid size-7 place-items-center rounded-full border text-sm font-bold ${n === 1 ? "border-accent bg-accent text-ink" : "border-outline text-muted"}`}>{done ? <Vote /> : n}</span>
      <div>
        <h2 className="mb-3 text-lg leading-7 font-bold tracking-tight sm:text-xl">{title}</h2>
        {children}
      </div>
    </li>
  );
}

function CopyButton({ text, label, compact }: { text: string; label: string; compact?: boolean }) {
  const { toast } = useApp();
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast("Allow clipboard access and try again.");
    }
  }
  return (
    <button onClick={copy} aria-label={copied ? "Copied" : label} title={label}
      className="inline-flex min-h-9 shrink-0 items-center justify-center gap-2 text-sm font-semibold text-board-text hover:text-accent">
      {copied ? <Vote className="text-accent" /> : <Copy size={15} />}
      <span aria-live="polite" className={compact ? "sr-only" : undefined}>{copied ? "Copied" : label}</span>
    </button>
  );
}
