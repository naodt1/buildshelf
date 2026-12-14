import Link from "next/link";
import { Contact, LegalPage } from "@/components/Legal";

export const metadata = { title: "Privacy Policy", description: "What Buildshelf stores, why, and how to export or delete it.", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="14 December 2026">
      <p>Buildshelf keeps a shelf of the projects you build. This page lists what we store to run it, who processes it, and how you can get it back or delete it. We don&apos;t sell data, show ads, or use tracking or analytics cookies.</p>

      <h2>What we store</h2>
      <ul>
        <li><b>Account:</b> your username, email, a hashed password (we never see the password itself), bio and avatar.</li>
        <li><b>GitHub sign-in (optional):</b> your GitHub id, username, avatar and an access token with read-only scopes. We use it only to list your public repositories when you start a vote.</li>
        <li><b>What you add:</b> builds, descriptions, screenshots, progress updates, votes, the reasons you give, and campaigns you start.</li>
        <li><b>Claude tokens:</b> a hash of each token you create, its name and when it was last used.</li>
        <li><b>Technical data:</b> a one-way hash of your IP address, kept briefly for rate limiting so we can block brute-force attempts and spam. Our hosting provider keeps standard request logs.</li>
      </ul>

      <h2>Private and public</h2>
      <p>New builds are private: only you and a cofounder you invite can see them. When you publish a build, its page, screenshots and updates are visible to anyone and may appear in search engines. Your profile shows your username, bio, avatar and public builds. Votes are public, together with any reason you write.</p>

      <h2>Cookies</h2>
      <p>We set one cookie to keep you signed in (30 days), and a short-lived one during GitHub sign-in to prevent request forgery. Both are strictly necessary, so there&apos;s no cookie banner.</p>

      <h2>Who processes data for us</h2>
      <ul>
        <li><b>Vercel</b> hosts the site and stores screenshots.</li>
        <li><b>Neon</b> runs the database.</li>
        <li><b>GitHub</b> handles sign-in if you choose it.</li>
        <li><b>Stripe</b> processes payment if you buy a boost. We never see your card details.</li>
      </ul>
      <p>Some of these providers process data outside the EU under standard contractual clauses.</p>

      <h2>Why we&apos;re allowed to</h2>
      <p>We process your data to provide the service you signed up for (Art. 6(1)(b) GDPR) and, for security measures like rate limiting, because we have a legitimate interest in keeping the service safe (Art. 6(1)(f) GDPR).</p>

      <h2>How long we keep it</h2>
      <p>We keep your data until you delete it or delete your account. Deleting your account removes your profile, builds, screenshots, campaigns, votes and tokens straight away. Copies in our providers&apos; backups expire on their normal schedule.</p>

      <h2>Your rights</h2>
      <p>In <Link href="/settings" className="text-accent hover:underline">Settings</Link> you can change your details, download everything as a JSON file, or delete your account. You also have the right to ask for access, correction, restriction or erasure, to object to processing, and to complain to a data protection authority. For anything else, reach us via <Contact />.</p>

      <h2>Changes</h2>
      <p>If this policy changes in a way that matters, we&apos;ll update the date above and tell signed-in users on the site.</p>
    </LegalPage>
  );
}
