import Link from "next/link";
import { ArrowRight, Grid } from "@/components/icons";
import { Cover } from "@/components/Cover";
import { TechIcon } from "@/components/TechIcon";
import { ProjectShelf } from "@/components/ProjectShelf";
import { getUser } from "@/lib/auth";
import { getExplore, type BuildCardData } from "@/lib/build-queries";
import { appUrl } from "@/lib/config";
import { agoShort } from "@/lib/format";
import styles from "./page.module.css";

// Arrange the illustrated editions together. Newly published builds rotate in as the newest twelve change.
const featured = ["lenhart/Pixel weather", "nadia/Recipe remixer", "yuki/tabnap", "devonk/envy", "mara/moodring"];

function shelfOrder(recent: BuildCardData[]) {
  const rank = (b: BuildCardData) => {
    const i = featured.indexOf(`${b.handle}/${b.title}`);
    return i < 0 ? 3 : i < 3 ? i : i + 1;
  };
  return recent.slice().sort((a, b) => rank(a) - rank(b)).map(({ id, title, handle, cover, tagline, stack, partner }) => ({ id, title, handle, cover, tagline, stack, partner }));
}

export default async function Landing() {
  const [user, recent] = await Promise.all([getUser(), getExplore({ take: 12 })]);
  const start = user ? "/shelf" : "/shelf?signup=1";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", name: "Buildshelf", url: appUrl(), description: "A shelf for everything you build with AI." },
      { "@type": "Organization", name: "Buildshelf", url: appUrl(), logo: `${appUrl()}/icon-512.png` },
    ],
  };

  return (
    <div className={styles.home}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className={styles.hero}>
        <h1>Your builds. <span>One shelf.</span></h1>
        <p>Showcase your AI coding projects.</p>
        <div className={styles.actions}>
          <Link href={start} className={styles.primary}>
            {user ? "My shelf" : "Start your shelf"} <ArrowRight size={18} />
          </Link>
          <Link href="/explore" className={styles.secondary}>
            <Grid size={17} /> Explore builds
          </Link>
        </div>
      </section>
      <ProjectShelf books={shelfOrder(recent)} />
      {recent.length > 0 && (
        <section className={styles.latest}>
          <div className={styles.sectionTitle}>
            <h2>Latest builds</h2>
            <Link href="/explore">View all <ArrowRight /></Link>
          </div>
          {recent.slice(0, 5).map(b => (
            <Link key={b.id} href={`/b/${b.id}`} className={styles.row}>
              <Cover src={b.cover} stack={b.stack} title={b.title} handle={b.handle} />
              <span className="min-w-0">
                <strong className="block truncate">{b.title}</strong>
                <span className="block truncate">{b.tagline}</span>
              </span>
              <span className="hidden truncate sm:block">@{b.handle}{b.partner && ` & @${b.partner.handle}`}</span>
              <span className="hidden items-center gap-3 md:flex">{b.madeWith.slice(0, 3).map(tool => <span key={tool} title={tool} aria-label={tool}><TechIcon name={tool} size={19} /></span>)}</span>
              <time dateTime={b.updatedAt.toISOString()}>{agoShort(b.updatedAt)}</time>
              <ArrowRight className="-rotate-45" size={18} />
            </Link>
          ))}
        </section>
      )}
      <section id="how" className={styles.how}>
        <div>
          <h2>How it works</h2>
          <p>Add a project or ask Claude to save it. Publish when ready.</p>
        </div>
        <div className="min-w-0">
          <Link href="/connect" className={styles.secondary}><TechIcon name="Claude" /> Connect Claude <ArrowRight /></Link>
        </div>
      </section>
    </div>
  );
}
