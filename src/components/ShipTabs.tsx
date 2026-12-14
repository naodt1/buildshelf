"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "./AppContext";

/** Sub-navigation for the Ship-or-skip pages. */
export function ShipTabs() {
  const path = usePathname();
  const router = useRouter();
  const { gate } = useApp();
  const tab = (on: boolean) => `shrink-0 border-b-2 py-2 text-sm sm:text-[15px] font-semibold no-underline ${on ? "border-accent text-accent hover:text-accent" : "border-transparent text-muted hover:text-foreground"}`;
  return (
    <nav aria-label="Ship or skip" className="no-scrollbar mb-8 flex gap-4 overflow-x-auto border-b border-divider sm:gap-7">
      <Link href="/feed" className={tab(path === "/feed" || path.startsWith("/c/"))}>Vote</Link>
      <Link href="/leaderboards" className={tab(path === "/leaderboards")}>Leaderboards</Link>
      <button onClick={() => gate(() => router.push("/me"), "Log in to see your vote campaigns.")} className={tab(path === "/me")}>My campaigns</button>
    </nav>
  );
}
