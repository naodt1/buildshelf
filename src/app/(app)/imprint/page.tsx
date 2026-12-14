import { notFound } from "next/navigation";
import { contactEmail, imprintText, LegalPage } from "@/components/Legal";

export const metadata = { title: "Imprint", alternates: { canonical: "/imprint" } };

export default function ImprintPage() {
  const text = imprintText();
  if (!text) notFound();
  const email = contactEmail();
  return (
    <LegalPage title="Imprint" updated="14 December 2026">
      <p className="whitespace-pre-line text-foreground">{text.replace(/\\n/g, "\n")}</p>
      {email && <p>Email: <a href={`mailto:${email}`} className="text-accent hover:underline">{email}</a></p>}
    </LegalPage>
  );
}
