"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createBuild, deleteBuild, updateBuild } from "@/app/build-actions";
import { AI_TOOLS, LIMITS, STATUSES, STATUS_LABEL, type BuildInput, type Status } from "@/lib/builds";
import Link from "next/link";
import { BookPreview } from "./BookPreview";
import { Close, Globe, Lock } from "./icons";
import { TechIcon } from "./TechIcon";
import { useApp } from "./AppContext";

export type FormBuild = {
  id: string;
  title: string;
  tagline: string | null;
  description: string | null;
  status: string;
  visibility: string;
  madeWith: string[];
  stack: string[];
  tokensBurned: bigint | null;
  liveUrl: string | null;
  repoUrl: string | null;
  artifactUrl: string | null;
};

const input = "w-full rounded-lg border border-board-line bg-card px-3 py-2.5 text-[15px] outline-none focus:border-accent";
const label = "mb-1.5 block text-sm font-semibold";

export function BuildForm({ build, owner = true, shared }: { build?: FormBuild; owner?: boolean; shared?: boolean }) {
  const router = useRouter();
  const { toast, user } = useApp();
  const [busy, start] = useTransition();
  const [err, setErr] = useState("");
  const [f, setF] = useState({
    title: build?.title ?? "",
    tagline: build?.tagline ?? "",
    description: build?.description ?? "",
    status: (build?.status ?? "in_progress") as Status,
    visibility: build?.visibility ?? "private",
    madeWith: build?.madeWith ?? [],
    stack: build?.stack ?? [],
    tokensBurned: build?.tokensBurned?.toString() ?? "",
    liveUrl: build?.liveUrl ?? "",
    repoUrl: build?.repoUrl ?? "",
    artifactUrl: build?.artifactUrl ?? "",
  });
  const [saved, setSaved] = useState(f);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    const { tokensBurned, ...fields } = f;
    // An open editor must not overwrite unrelated changes made by a cofounder.
    const data: BuildInput = build ? Object.fromEntries(
      Object.entries(fields).filter(([key, value]) => JSON.stringify(saved[key as keyof typeof fields]) !== JSON.stringify(value)),
    ) : fields;
    if (!owner) delete data.visibility;
    if (tokensBurned !== saved.tokensBurned) {
      data.tokensBurned = tokensBurned === "" ? null : Number(tokensBurned);
    }
    if (build && !Object.keys(data).length) return toast("No changes to save");
    start(async () => {
      const r = build ? await updateBuild(build.id, data) : await createBuild(data);
      if (r.error) return setErr(r.error);
      if (build) { setSaved(f); toast("Saved"); }
      else if ("id" in r) router.push(`/shelf/${r.id}?created=1`);
    });
  };

  const remove = () => {
    if (!build || !confirm(`Delete “${build.title}” and its screenshots? This can't be undone.`)) return;
    start(async () => {
      const r = await deleteBuild(build.id);
      if (r.error) return toast(r.error);
      toast("Deleted");
      router.push("/shelf");
    });
  };

  const form = (
    <form onSubmit={submit} className="flex min-w-0 flex-col gap-5">
      <div>
        <label className={label} htmlFor="title">Title</label>
        <input id="title" className={input} value={f.title} maxLength={LIMITS.title} onChange={(e) => set("title", e.target.value)} placeholder="Project name" required />
      </div>
      <div>
        <label className={label} htmlFor="tagline">Tagline</label>
        <input id="tagline" className={input} value={f.tagline} maxLength={LIMITS.tagline} onChange={(e) => set("tagline", e.target.value)} placeholder="What does it do?" />
      </div>

      <div>
        <span className={label}>Status</span>
        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map((s) => (
            <button type="button" key={s} onClick={() => set("status", s)} aria-pressed={f.status === s} className={`border-b-2 px-2 py-1 text-sm ${f.status === s ? "border-accent text-accent" : "border-transparent text-muted hover:text-foreground"}`}>
              {STATUS_LABEL[s]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className={label}>Made with</span>
        <TagInput value={f.madeWith} onChange={(v) => set("madeWith", v)} suggestions={AI_TOOLS} placeholder="Another tool…" />
      </div>
      <div>
        <span className={label}>Tech stack</span>
        <TagInput value={f.stack} onChange={(v) => set("stack", v)} placeholder="Next.js, Postgres, Stripe… (Enter to add)" />
      </div>

      <div>
        <label className={label} htmlFor="tokens">Tokens burned <span className="font-normal text-muted-3">(optional)</span></label>
        <input id="tokens" type="number" inputMode="numeric" min={0} step={1} max={Number.MAX_SAFE_INTEGER}
          className={input} placeholder="Total AI tokens used" aria-describedby="token-note"
          value={f.tokensBurned} onChange={(e) => set("tokensBurned", e.target.value)} />
        <p id="token-note" className="sr-only">Shown on the project page when provided.</p>
      </div>

      <div>
        <label className={label} htmlFor="desc">Description</label>
        <textarea id="desc" className={`${input} min-h-[112px] resize-y`} value={f.description} maxLength={LIMITS.description} onChange={(e) => set("description", e.target.value)} placeholder="How it works, what’s next…" />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {(
          [
            ["liveUrl", "Live link", "myapp.vercel.app"],
            ["repoUrl", "Repo", "github.com/you/myapp"],
            ["artifactUrl", "Artifact / chat link", "claude.ai/public/artifacts/…"],
          ] as const
        ).map(([k, l, ph]) => (
          <div key={k} className="min-w-0">
            <label className={label} htmlFor={k}>{l}</label>
            <input id={k} className={input} value={f[k]} onChange={(e) => set(k, e.target.value)} placeholder={ph} inputMode="url" />
          </div>
        ))}
      </div>

      {owner ? <label className="flex items-start gap-2.5 rounded-lg border border-border bg-card p-3">
        <input type="checkbox" className="mt-1 accent-accent" checked={f.visibility === "public"} onChange={(e) => set("visibility", e.target.checked ? "public" : "private")} />
        <span>
          <span className="block text-[15px] font-semibold">Public</span>
          <span className="block text-sm text-muted-2">Show on {shared ? "both profiles" : "your profile"} and in Explore.</span>
        </span>
      </label> : <p className="text-sm text-muted-2">Only the owner can change visibility or delete the project.</p>}

      {err && <p role="alert" className="m-0 text-sm text-urgent">{err}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <button disabled={busy} className="rounded-md bg-accent px-5 py-2.5 text-[15px] font-semibold text-ink hover:bg-accent-hover disabled:opacity-60">
          {busy ? "Saving…" : build ? "Save changes" : "Create build"}
        </button>
        {owner && build && (
          <button type="button" disabled={busy} onClick={remove} className="ml-auto p-0 text-sm text-urgent underline">
            Delete build
          </button>
        )}
      </div>
    </form>
  );

  if (build) return form;
  return (
    <div className="grid items-start gap-5 min-[900px]:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] min-[900px]:gap-16">
      <aside className="text-center min-[900px]:sticky min-[900px]:top-36 min-[900px]:col-start-2 min-[900px]:row-start-1 min-[900px]:pt-6">
        <BookPreview title={f.title.trim() || "New build"} stack={f.stack} handle={user?.handle ?? ""} />
        <div className="flex items-center justify-center gap-2 text-sm text-muted-2">
          {f.visibility === "private" ? <><Lock size={15} /> Only you</> : <><Globe size={15} /> Public</>}
        </div>
        <p className="mt-3 text-sm text-muted-2 max-[900px]:hidden">Add screenshots after saving.</p>
        <Link href="/connect" className="mt-5 inline-flex items-center gap-2 text-sm text-muted hover:text-accent max-[900px]:hidden">
          <TechIcon name="Claude" size={17} /> Import from Claude
        </Link>
      </aside>
      {form}
    </div>
  );
}

function TagInput({ value, onChange, suggestions = [], placeholder }: { value: string[]; onChange: (v: string[]) => void; suggestions?: string[]; placeholder?: string }) {
  const [draft, setDraft] = useState("");
  const has = (t: string) => value.some((v) => v.toLowerCase() === t.toLowerCase());
  const add = (t: string) => {
    const next = [...value];
    for (const part of t.split(",")) {
      const s = part.trim().slice(0, LIMITS.listItem);
      if (s && next.length < LIMITS.listItems && !next.some(v => v.toLowerCase() === s.toLowerCase())) next.push(s);
    }
    if (next.length !== value.length) onChange(next);
    setDraft("");
  };
  const toggle = (t: string) => (has(t) ? onChange(value.filter((v) => v.toLowerCase() !== t.toLowerCase())) : add(t));
  const extra = value.filter((v) => !suggestions.some((s) => s.toLowerCase() === v.toLowerCase()));
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {suggestions.map((s) => (
        <button type="button" key={s} onClick={() => toggle(s)} aria-pressed={has(s)} className={`inline-flex items-center gap-1.5 border-b-2 px-2 py-1.5 text-sm ${has(s) ? "border-accent text-accent" : "border-transparent text-muted hover:text-white"}`}>
          <TechIcon name={s} size={16} /> {s}
        </button>
      ))}
      {extra.map((s) => (
        <span key={s} className="flex min-w-0 items-center gap-1.5 py-1 pr-2 text-sm text-muted [overflow-wrap:anywhere]">
          <TechIcon name={s} size={16} /> {s}
          <button type="button" aria-label={`Remove ${s}`} onClick={() => toggle(s)} className="px-0.5 leading-none text-accent-ink/70 hover:text-accent-ink"><Close size={14} /></button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add(draft);
          } else if (e.key === "Backspace" && !draft && extra.length) toggle(extra[extra.length - 1]);
        }}
        onBlur={() => draft && add(draft)}
        placeholder={placeholder}
        aria-label={suggestions.length ? "Add AI tool" : "Add technology"}
        className={`${input} min-w-[160px] flex-1 basis-full`}
      />
    </div>
  );
}
