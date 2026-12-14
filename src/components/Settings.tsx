"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { changePassword, deleteAccount, disconnectGithub, signOutEverywhere, updateProfile, type AccountResult } from "@/app/account-actions";
import { useApp } from "./AppContext";

type Me = { handle: string; bio: string; email: string | null; hasPassword: boolean; github: string | null };

const input = "w-full rounded-lg border border-board-line bg-card px-3 py-2.5 text-[15px] outline-none focus:border-accent";
const label = "mb-1.5 block text-sm font-semibold";
const primary = "rounded-lg bg-accent px-4 py-2.5 text-[15px] font-bold text-ink hover:bg-accent-hover disabled:opacity-50";
const secondary = "rounded-lg border border-board-line px-4 py-2.5 text-[15px] font-semibold hover:border-foreground disabled:opacity-50";

function Section({ title, children, danger }: { title: string; children: React.ReactNode; danger?: boolean }) {
  return (
    <section className={`border-t py-8 ${danger ? "border-[#5a2626]" : "border-divider"}`}>
      <h2 className={`mb-5 text-lg font-bold ${danger ? "text-[#ff8a80]" : ""}`}>{title}</h2>
      {children}
    </section>
  );
}

function Err({ msg }: { msg?: string }) {
  return msg ? <p role="alert" className="mt-3 text-sm text-[#ff8a80]">{msg}</p> : null;
}

export function Settings({ me, githubAvailable }: { me: Me; githubAvailable: boolean }) {
  const { toast } = useApp();
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState<Record<string, string>>({});

  const run = async (key: string, fn: () => Promise<AccountResult>, done: string, after?: () => void) => {
    setBusy(key);
    setErr((e) => ({ ...e, [key]: "" }));
    const r = await fn();
    setBusy("");
    if (r.error) return setErr((e) => ({ ...e, [key]: r.error! }));
    toast(done);
    after?.();
  };

  const [handle, setHandle] = useState(me.handle);
  const [bio, setBio] = useState(me.bio);
  const [pw, setPw] = useState({ current: "", next: "" });
  const [confirm, setConfirm] = useState("");

  return (
    <div>
      <Section title="Profile">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run("profile", () => updateProfile({ handle, bio }), "Profile saved", () => router.refresh());
          }}
          className="flex flex-col gap-5"
        >
          <div>
            <label className={label} htmlFor="handle">Username</label>
            <div className="flex items-center rounded-lg border border-board-line bg-card focus-within:border-accent">
              <span className="pl-3 text-muted-3">buildshelf/u/</span>
              <input id="handle" value={handle} maxLength={30} onChange={(e) => setHandle(e.target.value)} className="w-full bg-transparent py-2.5 pr-3 text-[15px] outline-none" autoComplete="username" />
            </div>
            <p className="mt-1.5 text-sm text-muted-3">Changing it changes your profile link. Old links stop working.</p>
          </div>
          <div>
            <label className={label} htmlFor="bio">Bio</label>
            <textarea id="bio" value={bio} maxLength={160} rows={2} onChange={(e) => setBio(e.target.value)} className={input} placeholder="What do you build?" />
            <p className="tabular mt-1.5 text-right text-sm text-muted-3">{bio.length}/160</p>
          </div>
          <div className="flex items-center gap-3">
            <button className={primary} disabled={busy === "profile"}>{busy === "profile" ? "Saving…" : "Save profile"}</button>
            <Link href={`/u/${me.handle}`} className="text-sm text-muted-2 hover:text-accent">View profile</Link>
          </div>
          <Err msg={err.profile} />
        </form>
      </Section>

      <Section title="Sign-in">
        <dl className="mb-6 grid grid-cols-[110px_1fr] gap-y-3 text-[15px]">
          <dt className="text-muted-3">Email</dt>
          <dd className="m-0">{me.email ?? <span className="text-muted-3">None</span>}</dd>
          <dt className="text-muted-3">GitHub</dt>
          <dd className="m-0 flex flex-wrap items-center gap-3">
            {me.github ? (
              <>
                @{me.github}
                {me.hasPassword && (
                  <button type="button" className="text-sm text-muted-2 underline hover:text-accent" disabled={!!busy}
                    onClick={() => run("github", disconnectGithub, "GitHub disconnected", () => router.refresh())}>
                    Disconnect
                  </button>
                )}
              </>
            ) : githubAvailable ? (
              <a href="/api/auth/github?next=/settings" className="text-sm font-semibold text-accent hover:underline">Connect GitHub</a>
            ) : (
              <span className="text-muted-3">Not connected</span>
            )}
          </dd>
        </dl>
        <Err msg={err.github} />

        {me.email && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run("pw", () => changePassword(pw), "Password updated. Other devices were signed out.", () => setPw({ current: "", next: "" }));
            }}
            className="flex flex-col gap-4"
          >
            <input type="email" value={me.email} autoComplete="username" readOnly hidden />
            {me.hasPassword && (
              <div>
                <label className={label} htmlFor="pw-current">Current password</label>
                <input id="pw-current" type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} className={input} required />
              </div>
            )}
            <div>
              <label className={label} htmlFor="pw-next">{me.hasPassword ? "New password" : "Set a password"}</label>
              <input id="pw-next" type="password" autoComplete="new-password" minLength={8} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} className={input} required />
            </div>
            <div><button className={secondary} disabled={busy === "pw"}>{busy === "pw" ? "Saving…" : me.hasPassword ? "Change password" : "Set password"}</button></div>
            <Err msg={err.pw} />
          </form>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" className={secondary} disabled={!!busy}
            onClick={() => run("everywhere", signOutEverywhere, "Signed out everywhere", () => router.push("/"))}>
            Sign out on all devices
          </button>
        </div>
        <Err msg={err.everywhere} />
      </Section>

      <Section title="Claude connection">
        <p className="mb-4 text-[15px] text-muted-2">Create or revoke the tokens Claude uses to save to your shelf.</p>
        <Link href="/connect" className={`${secondary} inline-block no-underline`}>Manage tokens</Link>
      </Section>

      <Section title="Your data">
        <p className="mb-4 text-[15px] text-muted-2">Download your profile, builds, updates, campaigns and votes as a JSON file.</p>
        <a href="/api/account/export" className={`${secondary} inline-block no-underline`} download>Download my data</a>
      </Section>

      <Section title="Delete account" danger>
        <p className="mb-4 text-[15px] text-muted-2">
          This permanently deletes your profile, every build and screenshot, your campaigns, votes and Claude tokens. It can&apos;t be undone.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run("delete", () => deleteAccount(confirm), "Your account was deleted", () => {
              router.push("/");
              router.refresh();
            });
          }}
          className="flex flex-col gap-3"
        >
          <label className={label} htmlFor="confirm">Type <b className="text-foreground">{me.handle}</b> to confirm</label>
          <input id="confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={input} autoComplete="off" />
          <div>
            <button className="rounded-lg bg-[#c62828] px-4 py-2.5 text-[15px] font-bold text-white hover:bg-[#b71c1c] disabled:opacity-40" disabled={confirm.trim().toLowerCase() !== me.handle || busy === "delete"}>
              {busy === "delete" ? "Deleting…" : "Delete my account"}
            </button>
          </div>
          <Err msg={err.delete} />
        </form>
      </Section>
    </div>
  );
}
