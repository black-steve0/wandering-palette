import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

const NAV = [
  { to: "/", label: "home" },
  { to: "/blog", label: "blog" },
  { to: "/todo", label: "todo" },
  { to: "/portfolio", label: "stuff" },
  { to: "/map", label: "map" },
  { to: "/languages", label: "langs" },
] as const;

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="page mx-auto max-w-5xl px-4 py-6">
      <header className="y2k-card mb-8 flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-3xl y2k-rainbow-text font-[var(--font-display)]">
            ★ personal.zone
          </span>
          <span className="y2k-blink text-[var(--color-accent)]">_</span>
        </Link>
        <nav className="flex flex-wrap items-center gap-2 text-lg">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="px-2 py-1 font-[var(--font-display)] text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:y2k-glow-text"
              activeProps={{ className: "text-[var(--color-primary)] y2k-glow-text underline" }}
              activeOptions={{ exact: n.to === "/" }}
            >
              [{n.label}]
            </Link>
          ))}
        </nav>
      </header>
      <main>{children}</main>
      <footer className="mt-12 mb-4 text-center text-xs text-[var(--color-muted-foreground)] font-[var(--font-body)]">
        ✧ best viewed in netscape navigator ✧ built with vibes ✧
      </footer>
    </div>
  );
}
