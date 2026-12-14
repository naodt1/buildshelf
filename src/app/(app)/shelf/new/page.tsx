import Link from "next/link";
import { BuildForm } from "@/components/BuildForm";
import { ArrowRight } from "@/components/icons";
import { LoginPrompt } from "@/components/LoginPrompt";
import { getUser } from "@/lib/auth";

export const metadata = { title: "New build", robots: { index: false, follow: false } };

export default async function NewBuildPage() {
  if (!(await getUser())) return <LoginPrompt title="New build" reason="Log in to add a build to your shelf." />;
  return (
    <div className="mx-auto max-w-[680px] min-[900px]:max-w-[1040px]">
      <Link href="/shelf" className="inline-flex items-center gap-2 text-sm text-muted-2 hover:text-accent"><ArrowRight className="rotate-180" /> My shelf</Link>
      <h1 className="display mt-3 mb-6 text-[clamp(34px,4vw,48px)]">New build</h1>
      <BuildForm />
    </div>
  );
}
