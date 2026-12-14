"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { inviteCofounder, respondToCollaboration } from "@/app/build-actions";
import type { PartnerAction } from "@/lib/collaboration";
import { useApp } from "./AppContext";
import { People } from "./icons";

const labels = { accept: "Accept", decline: "Decline", cancel: "Cancel invite", leave: "Leave project", remove: "Remove" };
const success = { accept: "Added to your shelf", decline: "Invitation declined", cancel: "Invitation canceled", leave: "You left the project", remove: "Cofounder removed" };

function Actions({ id, actions }: { id: string; actions: PartnerAction[] }) {
  const { toast } = useApp();
  const router = useRouter();
  const [busy, start] = useTransition();
  function respond(action: PartnerAction) {
    if (action === "remove" && !confirm("Remove this cofounder? They’ll lose edit access and the project will leave their shelf.")) return;
    if (action === "leave" && !confirm("Leave this project? You’ll lose edit access and it will leave your shelf.")) return;
    start(async () => {
      try {
        const r = await respondToCollaboration(id, action);
        if (r.error) return toast(r.error);
        if (action === "leave") { router.replace("/shelf"); router.refresh(); }
        toast(success[action]);
      } catch {
        toast("Couldn’t update the invitation. Please try again.");
      }
    });
  }
  return (
    <div className="flex items-center gap-4">
      {actions.map(action => (
        <button key={action} disabled={busy} onClick={() => respond(action)}
          className={`py-2 text-sm font-semibold whitespace-nowrap disabled:opacity-60 ${action === "accept" ? "rounded-lg bg-accent px-4 text-ink" : "text-muted-2 hover:text-urgent"}`}>
          {labels[action]}
        </button>
      ))}
    </div>
  );
}

export function Invitation({ id, title, handle }: { id: string; title: string; handle: string }) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 border-b border-divider py-5">
      <div className="min-w-0 flex-1 basis-64 [overflow-wrap:anywhere]">
        <h2 className="flex items-center gap-2 text-sm text-muted-2"><People className="shrink-0 text-accent" />Cofounder invitation</h2>
        <p className="mt-1 text-[15px]"><Link href={`/u/${handle}`} className="font-semibold">@{handle}</Link> invited you to co-edit <strong>{title}</strong>.</p>
        <p className="mt-1 text-sm text-muted-3">Public projects appear on both profiles.</p>
      </div>
      <Actions id={id} actions={["accept", "decline"]} />
    </section>
  );
}

export function Cofounder({ buildId, owner, partner }: {
  buildId: string; owner: boolean; partner: { id: string; handle: string; accepted: boolean } | null;
}) {
  const { toast } = useApp();
  const [busy, start] = useTransition();
  const [handle, setHandle] = useState("");
  const [error, setError] = useState("");
  function invite(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    start(async () => {
      try {
        const r = await inviteCofounder(buildId, handle);
        if (r.error) return setError(r.error);
        setHandle("");
        toast("Invitation sent to their shelf");
      } catch {
        setError("Couldn’t invite this builder. Please try again.");
      }
    });
  }
  return (
    <section className="mb-7 border-y border-divider py-5">
      <h2 className="mb-2 flex items-center gap-2 text-lg font-bold"><People size={19} className="text-accent" />Cofounder</h2>
      {partner ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="min-w-0 text-sm text-muted-2 [overflow-wrap:anywhere]">
            <Link href={`/u/${partner.handle}`} className="font-semibold">@{partner.handle}</Link>
            {partner.accepted ? owner ? " · Can edit" : " · Project owner" : " · Invite pending"}
          </p>
          <Actions id={partner.id} actions={[!owner ? "leave" : partner.accepted ? "remove" : "cancel"]} />
        </div>
      ) : owner && (
        <form onSubmit={invite}>
          <p className="mb-3 text-sm text-muted-2">Invite one builder to edit this project and share credit on both shelves.</p>
          <div className="flex items-center gap-2">
            <input aria-label="Cofounder username" autoComplete="off" autoCapitalize="none" spellCheck={false} required value={handle}
              onChange={e => { setHandle(e.target.value); setError(""); }}
              className="min-w-0 flex-1 rounded-lg border border-board-line bg-card px-3 py-2 text-[15px] outline-none focus:border-accent sm:max-w-72" placeholder="@username" />
            <button disabled={busy || !handle.trim()} className="rounded-lg bg-accent px-4 py-2 text-[15px] font-bold text-ink disabled:opacity-60">
              {busy ? "Sending…" : "Invite"}
            </button>
          </div>
          {error && <p role="alert" className="mt-2 text-sm text-urgent">{error}</p>}
        </form>
      )}
    </section>
  );
}
