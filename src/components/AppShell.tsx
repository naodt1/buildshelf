"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { logout } from "@/app/actions";
import type { PublicUser } from "@/lib/auth";
import { AppContext, type AppCtx, type AuthMode } from "./AppContext";
import { AuthModal } from "./AuthModal";
import { Avatar } from "./Avatar";
import { Compass, Gear, Shelf, Plus, SignOut, Trophy } from "./icons";
import { TechIcon } from "./TechIcon";
import { SiteFooter } from "./SiteFooter";
import { Logo } from "./Logo";
import { PostPanel } from "./PostPanel";

type Builder = { id: string; handle: string; avatarUrl: string | null };

export function AppShell({ user, invites, topBuilders, githubMock, githubEnabled, boostEnabled, children }: { user: PublicUser | null; invites: number; topBuilders: Builder[]; githubMock: boolean; githubEnabled: boolean; boostEnabled: boolean; children: React.ReactNode }) {
  const router = useRouter();
  const home = usePathname() === "/";
  const [me, setMe] = useState(user);
  const [auth, setAuth] = useState<{ mode: AuthMode; reason: string } | null>(null);
  const [postOpen, setPostOpen] = useState(false);
  const [toastText, setToastText] = useState("");
  const pending = useRef<(() => void) | null>(null);
  const tt = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Server is the source of truth; follow it after refreshes.
  const [prevUser, setPrevUser] = useState(user);
  if (user !== prevUser) {
    setPrevUser(user);
    setMe(user);
  }

  const toast = useCallback((t: string) => {
    setToastText(t);
    clearTimeout(tt.current);
    tt.current = setTimeout(() => setToastText(""), 2800);
  }, []);

  const gate = useCallback(
    (fn: () => void, reason: string) => {
      if (me) return fn();
      pending.current = fn;
      setAuth({ mode: "login", reason });
    },
    [me],
  );

  const openAuth = useCallback((mode: AuthMode) => {
    pending.current = null;
    setAuth({ mode, reason: "" });
  }, []);

  const openPost = useCallback(() => gate(() => setPostOpen(true), "Log in to post your projects."), [gate]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      pending.current = null;
      setAuth(null);
      setPostOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const ctx: AppCtx = useMemo(() => ({ user: me, gate, openAuth, openPost, toast }), [me, gate, openAuth, openPost, toast]);

  const finishAuth = (u: PublicUser) => {
    setMe(u);
    setAuth(null);
    const fn = pending.current;
    pending.current = null;
    router.refresh();
    fn?.();
  };

  const doLogout = async () => {
    await logout();
    setMe(null);
    router.push("/explore");
    toast("Logged out");
  };

  const goShelf = () => gate(() => router.push("/shelf"), "Log in to see your shelf.");


  return (
    <AppContext.Provider value={ctx}>
      <div id="top" className="flex min-h-dvh flex-col">
        <a href="#content" className="sr-only z-50 bg-bg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:p-3">Skip to content</a>
        <header className="pegboard sticky top-0 z-30 border-b border-white/10">
          <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-x-2 px-4 pt-3 sm:px-6 md:pt-0">
            <Link href="/" className="flex text-white no-underline hover:text-white" aria-label="Buildshelf home">
              <Logo />
            </Link>
            <TopNav invites={invites} goShelf={goShelf} />
            <div className="flex items-center gap-2 sm:gap-4">
              {me ? (
                <>
                  <Link href="/shelf/new" aria-label="New build" className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-accent px-3 text-[15px] font-bold text-ink hover:text-ink">
                    <Plus size={16} /><span className="max-[460px]:hidden">New build</span>
                  </Link>
                  <Link href={`/u/${me.handle}`} className="flex items-center rounded-full hover:ring-2 hover:ring-accent" aria-label="Your profile" title={`@${me.handle}`}>
                    <Avatar handle={me.handle} url={me.avatarUrl} size={32} />
                  </Link>
                  <Link href="/settings" className="grid size-8 place-items-center text-board-muted hover:text-white max-[400px]:hidden" aria-label="Settings" title="Settings">
                    <Gear size={18} />
                  </Link>
                  <button onClick={doLogout} className="grid size-8 place-items-center text-board-muted hover:text-white" aria-label="Log out" title="Log out">
                    <SignOut size={18} />
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => openAuth("login")} className="px-1 py-2 text-sm font-semibold text-board-text hover:text-white sm:text-[15px]">Log in</button>
                  <button onClick={() => openAuth("signup")} className="rounded-lg bg-accent px-3 py-2 text-sm font-bold text-ink sm:px-4 sm:text-[15px]">Sign up</button>
                </>
              )}
            </div>
          </div>
        </header>

        <main id="content" className={home ? "flex-1" : "mx-auto w-full max-w-[1180px] flex-1 px-4 pt-6 pb-16 sm:px-6 sm:pt-8"}>{children}</main>

        <SiteFooter builders={topBuilders} />

        {postOpen && (
          <PostPanel
            githubMock={githubMock}
            boostEnabled={boostEnabled}
            onClose={() => setPostOpen(false)}
            onPosted={(id) => {
              setPostOpen(false);
              router.push(`/me?c=${id}`);
              toast("Posted");
            }}
          />
        )}
        {auth && (
          <AuthModal
            mode={auth.mode}
            reason={auth.reason}
            onMode={(mode) => setAuth({ ...auth, mode })}
            onClose={() => {
              pending.current = null;
              setAuth(null);
            }}
            onDone={finishAuth}
            githubEnabled={githubEnabled}
            githubMock={githubMock}
          />
        )}
        {toastText && (
          <div role="status" className="fixed bottom-[max(24px,env(safe-area-inset-bottom))] left-1/2 z-40 w-max max-w-[calc(100%-32px)] -translate-x-1/2 rounded-lg border border-outline bg-fill-2 px-4 py-2.5 text-center text-[15px] text-white">
            {toastText}
          </div>
        )}
        <Suspense>
          <UrlSignals onPost={openPost} onLogin={openAuth} toast={toast} />
        </Suspense>
      </div>
    </AppContext.Provider>
  );
}

function TopNav({ goShelf, invites }: { invites: number; goShelf: () => void }) {
  const path = usePathname();
  const active = path.split("/")[1];
  const current = (group: string[]) => group.includes(active) ? "page" as const : undefined;
  const link = "flex items-center gap-2 border-b-2 border-transparent py-3 text-[13px] font-semibold text-board-muted no-underline hover:text-white aria-[current=page]:border-accent aria-[current=page]:text-white max-sm:flex-col max-sm:gap-1 sm:text-sm md:py-6 lg:text-[15px] [&>svg]:size-[17px] sm:max-[960px]:[&>svg]:hidden";
  return (
    <nav aria-label="Main" className="order-last flex w-full items-center justify-between gap-2 whitespace-nowrap sm:gap-5 md:order-none md:w-auto lg:gap-7">
      <Link href="/explore" className={link} aria-current={current(["explore","b","u"])}><Compass />Explore</Link>
      <button onClick={goShelf} className={link} aria-current={current(["shelf"])}><Shelf /><span className="relative">My shelf{invites > 0 && <span title="Pending invitations" className="absolute -top-0.5 -right-2 size-1.5 rounded-full bg-accent"><span className="sr-only">, {invites} pending</span></span>}</span></button>
      <Link href="/connect" className={link} aria-current={current(["connect"])}><TechIcon name="Claude" size={17} />Connect</Link>
      <Link href="/feed" className={link} aria-current={current(["feed","c","me","leaderboards"])}><Trophy />Ship or skip</Link>
    </nav>
  );
}

/** One-shot signals passed back via the URL after redirects (OAuth, Stripe). */
function UrlSignals({ onPost, onLogin, toast }: { onPost: () => void; onLogin: (m: AuthMode) => void; toast: (t: string) => void }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    const msgs: Record<string, string> = { boosted: "Boosted for 48 hours", "github=taken": "That GitHub account is linked to another user", "auth=failed": "GitHub login failed" };
    const keys = ["post", "login", "boosted", "github", "auth"];
    if (!keys.some((k) => params.has(k))) return;
    if (params.get("post") === "1") onPost();
    if (params.get("login") === "1") onLogin("login");
    if (params.get("boosted") === "1") toast(msgs.boosted);
    if (params.get("github") === "taken") toast(msgs["github=taken"]);
    if (params.get("auth") === "failed") toast(msgs["auth=failed"]);
    const next = new URLSearchParams(params);
    keys.forEach((k) => next.delete(k));
    router.replace(pathname + (next.size ? `?${next}` : ""), { scroll: false });
  }, [params, onPost, onLogin, toast, router, pathname]);
  return null;
}
