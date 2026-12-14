import Link from "next/link";

/** Contact address for legal and abuse requests. Set CONTACT_EMAIL in the environment. */
export const contactEmail = () => process.env.CONTACT_EMAIL?.trim() || null;
/** Operator details for the imprint (Impressum). Set IMPRINT to multi-line text. */
export const imprintText = () => process.env.IMPRINT?.trim() || null;

export function Contact() {
  const email = contactEmail();
  return email ? (
    <a href={`mailto:${email}`} className="text-accent hover:underline">{email}</a>
  ) : (
    <>the contact details on our <Link href="/imprint" className="text-accent hover:underline">imprint</Link></>
  );
}

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <article className="legal mx-auto max-w-[680px] py-6 text-[16px] leading-relaxed text-pretty text-muted sm:py-12">
      <h1 className="display mb-2 text-[clamp(36px,5vw,52px)] text-foreground">{title}</h1>
      <p className="mb-10 text-sm text-muted-3">Last updated {updated}</p>
      {children}
    </article>
  );
}
