import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteShell } from "@/components/SiteShell";
import { call } from "@/lib/call";

export const Route = createFileRoute("/portfolio")({
  head: () => ({
    meta: [
      { title: "stuff — personal.zone" },
      { name: "description", content: "things i've made" },
    ],
  }),
  component: PortfolioPage,
});

type Item = { id: string; title: string; description: string; url: string | null; tag: string | null; created_at: string };

function PortfolioPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [composing, setComposing] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", url: "", tag: "" });

  async function load() {
    const { items } = await call<{ items: Item[] }>("listPortfolio");
    setItems(items ?? []);
  }
  useEffect(() => { load(); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;
    await call("createPortfolio", form);
    setForm({ title: "", description: "", url: "", tag: "" });
    setComposing(false);
    load();
  }
  async function remove(id: string) {
    if (!confirm("delete?")) return;
    await call("deletePortfolio", { id });
    load();
  }

  return (
    <SiteShell>
      <div className="flex items-end justify-between mb-6 flex-wrap gap-3">
        <h1 className="text-5xl y2k-glow-text text-[var(--color-primary)]">~/stuff</h1>
        <button className="y2k-btn" onClick={() => setComposing((v) => !v)}>
          {composing ? "× close" : "+ new thing"}
        </button>
      </div>

      {composing && (
        <form onSubmit={submit} className="y2k-card p-5 mb-6 space-y-3">
          <input className="y2k-input text-xl" placeholder="title" value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })} autoFocus />
          <input className="y2k-input" placeholder="tag (e.g. game, art, code)" value={form.tag}
            onChange={(e) => setForm({ ...form, tag: e.target.value })} />
          <input className="y2k-input" placeholder="link (optional)" value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })} />
          <textarea className="y2k-input min-h-[100px]" placeholder="what is it?" value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <button className="y2k-btn" type="submit">save ★</button>
        </form>
      )}

      {items.length === 0 ? (
        <div className="y2k-card p-8 text-center text-[var(--color-muted-foreground)]">
          nothing here yet — add your first project ↑
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((it) => (
            <article key={it.id} className="y2k-card p-5 group">
              <header className="flex items-baseline justify-between gap-2">
                <h2 className="text-2xl text-[var(--color-secondary)]">{it.title}</h2>
                <button
                  onClick={() => remove(it.id)}
                  className="opacity-0 group-hover:opacity-100 text-xs text-[var(--color-destructive)] font-[var(--font-display)]"
                >
                  [x]
                </button>
              </header>
              {it.tag && <span className="y2k-tag mt-2">{it.tag}</span>}
              {it.description && (
                <p className="mt-3 text-[var(--color-muted-foreground)] whitespace-pre-wrap">{it.description}</p>
              )}
              {it.url && (
                <a href={it.url} target="_blank" rel="noreferrer"
                  className="mt-3 inline-block text-[var(--color-accent)] hover:underline font-[var(--font-display)]">
                  → visit
                </a>
              )}
            </article>
          ))}
        </div>
      )}
    </SiteShell>
  );
}
