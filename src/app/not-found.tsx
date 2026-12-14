import Link from "next/link";
import { BookPreview } from "@/components/BookPreview";
import { ArrowRight } from "@/components/icons";
import { Logo } from "@/components/Logo";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 px-4 py-10 text-center">
      <Link href="/" aria-label="Buildshelf home"><Logo /></Link>
      <BookPreview title="404" stack={[]} handle="" />
      <div>
        <h1 className="display text-[clamp(32px,4vw,48px)]">Page unavailable</h1>
        <p className="mt-3 text-muted-2">This link may be private or out of date.</p>
      </div>
      <Link href="/explore" className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 font-bold text-ink hover:text-ink">
        Explore builds <ArrowRight />
      </Link>
    </main>
  );
}
