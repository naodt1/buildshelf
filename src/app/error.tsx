"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Logo } from "@/components/Logo";

export default function Error({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="flex max-w-[420px] flex-col items-center text-center">
        <Link href="/" aria-label="Buildshelf home" className="mb-10 no-underline">
          <Logo />
        </Link>
        <h1 className="m-0 mb-2 text-[32px] leading-tight font-bold tracking-[-.03em]">Couldn’t load this page</h1>
        <p className="m-0 mb-6 text-muted-2">Try again or return to Explore.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={() => retry()} className="rounded-md bg-accent px-4 py-2.5 text-[15px] font-semibold text-ink hover:bg-accent-hover">Try again</button>
          <Link href="/explore" className="rounded-md border border-outline bg-card px-4 py-2.5 text-[15px] font-semibold no-underline">Explore projects</Link>
        </div>
      </div>
    </div>
  );
}
