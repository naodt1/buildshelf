"use client";

import { useEffect } from "react";
import { BookPreview } from "./BookPreview";
import { useApp } from "./AppContext";

export function LoginPrompt({ reason, title = "My projects", signup = false }: { reason: string; title?: string; signup?: boolean }) {
  const { gate, openAuth, user } = useApp();
  // Open the modal straight away; after login the server re-renders this page.
  useEffect(() => {
    if (user) return;
    if (signup) openAuth("signup");
    else gate(() => {}, reason);
  }, [gate, openAuth, reason, signup, user]);
  return (
    <div className="mx-auto max-w-[680px] pt-8 text-center">
      <BookPreview title={title} stack={[]} handle="" />
      <h1 className="display mt-12 mb-3 text-[32px]">{title}</h1>
      <p className="mb-5 text-muted-2">{reason}</p>
      <button onClick={() => signup ? openAuth("signup") : gate(() => {}, reason)} className="rounded-lg bg-accent px-5 py-2.5 text-[15px] font-bold text-ink">
        {signup ? "Create your account" : "Log in"}
      </button>
    </div>
  );
}
