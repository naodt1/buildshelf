"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { login, signup, type AuthResult } from "@/app/actions";
import type { PublicUser } from "@/lib/auth";
import type { AuthMode } from "./AppContext";
import { Logo } from "./Logo";
import { Close, GitHubMark } from "./icons";

type Field = "handle" | "email" | "pw";

const inputCls = (bad: boolean) =>
  `w-full rounded-lg border bg-card px-3 py-2.5 text-[15px] outline-none focus:border-foreground focus:shadow-[0_0_0_3px_var(--color-accent-tint)] ${bad ? "border-urgent" : "border-outline"}`;

export function AuthModal({
  mode,
  reason,
  onMode,
  onClose,
  onDone,
  githubEnabled, githubMock,
}: {
  mode: AuthMode;
  reason: string;
  onMode: (m: AuthMode) => void;
  onClose: () => void;
  onDone: (u: PublicUser) => void;
  githubEnabled: boolean;
  githubMock: boolean;
}) {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const [f, setF] = useState({ handle: "", email: "", pw: "" });
  const [err, setErr] = useState<{ field: Field; error: string } | null>(null);
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const signupMode = mode === "signup";

  const set = (k: Field) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setF({ ...f, [k]: e.target.value });
    if (err?.field === k) setErr(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Mirror the server checks for instant feedback.
    if (signupMode && !/^[a-z0-9_.-]{2,}$/i.test(f.handle.trim())) return setErr({ field: "handle", error: "Use 2+ letters, numbers, _ . or -" });
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) return setErr({ field: "email", error: "Enter a valid email" });
    if (f.pw.length < 8) return setErr({ field: "pw", error: signupMode ? "At least 8 characters" : "Wrong email or password" });
    setBusy(true);
    let r: AuthResult;
    try {
      r = signupMode ? await signup(f) : await login(f);
    } catch {
      return setErr({ field: "email", error: "Couldn’t connect. Check your connection and try again." });
    } finally {
      setBusy(false);
    }
    if (!r.ok) return setErr({ field: r.field, error: r.error });
    onDone(r.user);
  };

  const switchMode = () => {
    onMode(signupMode ? "login" : "signup");
    setErr(null);
  };

  const errFor = (k: Field) => err?.field === k && <span role="alert" className="text-[13px] text-urgent">{err.error}</span>;

  return (
    <dialog
      ref={dialog}
      aria-labelledby="auth-heading"
      onCancel={onClose}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      className="m-auto max-h-[calc(100dvh-32px)] w-[min(400px,calc(100%-32px))] overflow-auto rounded-[14px] border border-border bg-card text-foreground backdrop:bg-black/75"
    >
      <div className="p-5 sm:p-7">
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3.5 right-3.5 grid size-8 place-items-center rounded-full text-xl leading-none text-muted-3 hover:bg-fill hover:text-foreground"
        >
          <Close />
        </button>
        <Logo className="mb-5" size={24} />
        <h2 id="auth-heading" className="m-0 mb-1 text-[22px] leading-tight font-bold">
          {signupMode ? "Create your account" : "Welcome back"}
        </h2>
        <p className="m-0 mb-5.5 text-sm text-muted-2">
          {signupMode ? "Start a shelf for your builds." : reason || "Log in to manage your builds."}
        </p>
        {githubEnabled && <>
        <a
          href={`/api/auth/github?next=${encodeURIComponent(pathname || "/feed")}`}
          className="flex w-full items-center justify-center gap-2.5 rounded-lg bg-fill-3 p-3 text-[15px] font-semibold text-white no-underline hover:bg-outline hover:text-white"
        >
          <GitHubMark />
          {githubMock ? "Use demo account" : "Continue with GitHub"}
        </a>
        <div className="my-4.5 flex items-center gap-3 text-[13px] text-muted-3">
          <span className="h-px flex-1 bg-border" />
          or with email
          <span className="h-px flex-1 bg-border" />
        </div>
        </>}
        <form onSubmit={submit} noValidate className="flex flex-col gap-3.5">
          {signupMode && (
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold">Username</span>
              <input value={f.handle} onChange={set("handle")} autoComplete="username" placeholder="e.g. mara" className={inputCls(err?.field === "handle")} />
              {errFor("handle")}
            </label>
          )}
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold">Email</span>
            <input type="email" value={f.email} onChange={set("email")} autoComplete="email" placeholder="you@example.com" className={inputCls(err?.field === "email")} />
            {errFor("email")}
          </label>
          <div className="flex flex-col gap-1.5">
            <span className="flex items-baseline justify-between">
              <label htmlFor="auth-pw" className="text-sm font-semibold">Password</label>
            </span>
            <span className="relative block">
              <input
                id="auth-pw"
                type={showPw ? "text" : "password"}
                value={f.pw}
                onChange={set("pw")}
                autoComplete={signupMode ? "new-password" : "current-password"}
                placeholder={signupMode ? "8+ characters" : ""}
                className={`${inputCls(err?.field === "pw")} pr-14`}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-md px-2 py-1 text-[13px] text-muted-2 hover:bg-fill"
              >
                {showPw ? "Hide" : "Show"}
              </button>
            </span>
            {errFor("pw")}
          </div>
          <button
            type="submit"
            disabled={busy}
            className="mt-1 w-full rounded-lg bg-accent p-3 text-[15px] font-semibold text-ink hover:bg-accent-hover disabled:opacity-60"
          >
            {signupMode ? "Create account" : "Log in"}
          </button>
        </form>
        {signupMode && (
          <p className="m-0 mt-3 text-center text-[13px] text-muted-3">
            By signing up you agree to the <a href="/terms" target="_blank" className="underline hover:text-accent">Terms</a> and{" "}
            <a href="/privacy" target="_blank" className="underline hover:text-accent">Privacy Policy</a>.
          </p>
        )}
        <p className="m-0 mt-4.5 text-center text-sm text-muted-2">
          {signupMode ? "Already have an account?" : "New to Buildshelf?"}{" "}
          <button onClick={switchMode} className="p-0 text-sm font-semibold text-link">
            {signupMode ? "Log in" : "Create an account"}
          </button>
        </p>
      </div>
    </dialog>
  );
}
