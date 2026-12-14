import { ArrowRight } from "@/components/icons";
import Link from "next/link";

export const metadata = {
  title: "About",
  description: "Buildshelf is a public library of things people build with AI, finished or not. Connect Claude and it saves your projects with screenshots, the stack and a progress log.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-[660px] py-6 text-[17px] leading-relaxed text-pretty text-muted sm:py-12">
      <h1 className="display mb-6 text-[clamp(36px,5vw,56px)] text-foreground">About Buildshelf</h1>
      <p className="mb-5 text-xl text-foreground">A shelf for your coding projects, from first experiments to shipped apps.</p>
      <p>Add screenshots, links and the tools you used. Each project gets its own page and a log of what changed.</p>
      <p className="mt-4"><Link href="/connect" className="text-accent hover:underline">Connect Claude</Link> and ask it to save your work. New projects stay private until you publish them.</p>
      <p className="mt-4">Unsure what to finish? Let other builders vote in <Link href="/feed" className="text-accent hover:underline">Ship or skip</Link>.</p>
      <Link href="/explore" className="mt-8 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-[15px] font-bold text-ink hover:text-ink">Explore builds <ArrowRight /></Link>
    </article>
  );
}
