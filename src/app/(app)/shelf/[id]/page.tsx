import Link from "next/link";
import { notFound } from "next/navigation";
import { Cofounder } from "@/components/Cofounder";
import { BuildForm } from "@/components/BuildForm";
import { LoginPrompt } from "@/components/LoginPrompt";
import { ShotManager } from "@/components/ShotManager";
import { UpdateLog } from "@/components/UpdateLog";
import { getUser } from "@/lib/auth";
import { getBuild } from "@/lib/build-queries";

export const metadata = { title: "Edit build", robots: { index: false, follow: false } };

export default async function EditBuildPage({ params, searchParams }: PageProps<"/shelf/[id]">) {
  const user = await getUser();
  if (!user) return <LoginPrompt title="Edit build" reason="Log in to edit your build." />;
  const b = await getBuild((await params).id, user.id);
  if (!b || !b.canEdit) notFound();
  const created = (await searchParams).created === "1";

  return (
    <div className="mx-auto max-w-[680px]">
      <div className="flex items-center gap-3 text-sm">
        <Link href="/shelf" className="text-muted-2 no-underline">← My shelf</Link>
        <Link href={`/b/${b.id}`} className="ml-auto font-semibold text-link no-underline">View page →</Link>
      </div>
      <h1 className="display m-0 mt-3 mb-6 text-[32px] break-words">{b.title}</h1>
      {created && <p className="m-0 mb-5 rounded-lg bg-accent-soft px-3.5 py-2.5 text-[15px] text-accent-ink">Saved. Add a screenshot for your cover.</p>}

      <Cofounder buildId={b.id} owner={b.own} partner={b.collaboration && {
        id: b.collaboration.id, accepted: !!b.collaboration.acceptedAt,
        handle: b.own ? b.collaboration.user.handle : b.user.handle,
      }} />

      <section className="mb-8">
        <h2 className="m-0 mb-3 text-lg font-bold">Screenshots</h2>
        <ShotManager buildId={b.id} shots={b.shots} />
      </section>

      <section className="mb-8">
        <h2 className="m-0 mb-3 text-lg font-bold">Details</h2>
        <BuildForm build={b} owner={b.own} shared={!!b.partner} />
      </section>

      <section>
        <h2 className="m-0 mb-3 text-lg font-bold">Progress log</h2>
        <UpdateLog buildId={b.id} updates={b.updates} editable owner={b.own} />
      </section>
    </div>
  );
}
