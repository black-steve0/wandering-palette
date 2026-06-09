import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/SiteShell";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "personal.zone — home" },
      { name: "description", content: "welcome to my corner of the internet." },
    ],
  }),
  component: Home,
});

const TILES = [
  { to: "/blog", emoji: "✎", title: "blog", blurb: "thoughts, posts, ramblings" },
  { to: "/todo", emoji: "✓", title: "todo", blurb: "what i'm doing or avoiding" },
  { to: "/portfolio", emoji: "★", title: "stuff", blurb: "projects + things i've made" },
  { to: "/map", emoji: "◉", title: "map", blurb: "color the world, one country at a time" },
] as const;

function Home() {
  return (
    <SiteShell>
      <section className="y2k-card px-6 py-10 mb-8 text-center">
        <p className="text-[var(--color-accent)] font-[var(--font-display)] text-xl">
          welcome to my homepage <span className="y2k-blink">▮</span>
        </p>
        <h1 className="mt-2 text-5xl md:text-7xl y2k-rainbow-text">hi, i'm a person</h1>
        <p className="mt-4 max-w-xl mx-auto text-[var(--color-muted-foreground)]">
          this is a little corner of the web for the random stuff i make, write, and think about.
          there's no algorithm here. just vibes.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/blog" className="y2k-btn">read the blog →</Link>
          <Link to="/map" className="y2k-btn y2k-btn-ghost">paint the map ◉</Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {TILES.map((t, i) => (
          <Link
            key={t.to}
            to={t.to}
            className="y2k-card p-5 hover:-translate-y-1 transition-transform block"
            style={{ animationDelay: `${i * 0.3}s` }}
          >
            <div className="flex items-baseline gap-3">
              <span className="text-4xl y2k-float inline-block text-[var(--color-primary)]">{t.emoji}</span>
              <h2 className="text-3xl text-[var(--color-secondary)]">{t.title}</h2>
            </div>
            <p className="mt-2 text-[var(--color-muted-foreground)]">{t.blurb}</p>
          </Link>
        ))}
      </section>
    </SiteShell>
  );
}
