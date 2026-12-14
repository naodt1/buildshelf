import Link from "next/link";
import { Contact, LegalPage } from "@/components/Legal";

export const metadata = { title: "Terms of Use", description: "The rules for using Buildshelf.", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use" updated="14 December 2026">
      <p>These terms apply when you use Buildshelf. By creating an account you agree to them. They&apos;re written to be read, so here&apos;s the short version: your work stays yours, be decent, and don&apos;t post anything you don&apos;t have the right to share.</p>

      <h2>Your account</h2>
      <p>You need to be at least 16 to sign up. Keep your password and Claude tokens secret. You&apos;re responsible for what happens with them, including what Claude saves to your shelf through a token you created. Revoke a token on the <Link href="/connect" className="text-accent hover:underline">Connect</Link> page if it leaks.</p>

      <h2>Your content</h2>
      <p>You keep ownership of everything you post. By publishing a build, vote or update, you let us store it, show it on Buildshelf, and use it in previews when people share links to it. This permission ends when you delete the content, apart from copies others already shared. Private builds are shown only to you and a cofounder you accept.</p>

      <h2>What&apos;s not allowed</h2>
      <ul>
        <li>Posting things you don&apos;t have the rights to, or other people&apos;s private data.</li>
        <li>Illegal content, harassment, hate, or sexual content involving minors.</li>
        <li>Malware, phishing, or links meant to trick people.</li>
        <li>Spam, fake accounts, or gaming votes and leaderboards.</li>
        <li>Overloading the service or getting around rate limits.</li>
      </ul>
      <p>We can remove content or suspend accounts that break these rules. To report something, contact <Contact />.</p>

      <h2>Boosts</h2>
      <p>A boost pins a vote campaign to the top of the feed for 48 hours. It&apos;s paid once through Stripe at the price shown, and it covers only that placement. If something goes wrong on our side, we&apos;ll refund you.</p>

      <h2>The service</h2>
      <p>Buildshelf is provided as it is. We work to keep it running and your data safe, but can&apos;t promise it will always be available or error-free. Keep your own copies of anything important; you can export your data in Settings at any time. We may change or end features, and will give reasonable notice before shutting the service down.</p>

      <h2>Liability</h2>
      <p>We&apos;re liable without limit for intent and gross negligence, and for injury to life, body or health. For slight negligence, we&apos;re liable only for breaches of essential obligations, limited to the damage that was typically foreseeable.</p>

      <h2>Ending</h2>
      <p>You can delete your account at any time in <Link href="/settings" className="text-accent hover:underline">Settings</Link>. German law applies, except where the law of your country gives you more protection.</p>
    </LegalPage>
  );
}
