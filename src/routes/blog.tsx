import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteShell } from "@/components/SiteShell";
import { call } from "@/lib/call";

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { title: "blog — personal.zone" },
      { name: "description", content: "my personal blog" },
    ],
  }),
  component: BlogPage,
});

type Post = { id: string; title: string; content: string; mood: string | null; created_at: string };

function BlogPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState("");
  const [composing, setComposing] = useState(false);

  async function load() {
    setLoading(true);
    const { posts } = await call<{ posts: Post[] }>("listPosts");
    setPosts(posts ?? []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    await call("createPost", { title, content, mood: mood || null });
    setTitle(""); setContent(""); setMood(""); setComposing(false);
    load();
  }
  async function remove(id: string) {
    if (!confirm("delete this post?")) return;
    await call("deletePost", { id });
    load();
  }

  return (
    <SiteShell>
      <div className="flex items-end justify-between mb-6 flex-wrap gap-3">
        <h1 className="text-5xl y2k-glow-text text-[var(--color-primary)]">~/blog</h1>
        <button className="y2k-btn" onClick={() => setComposing((v) => !v)}>
          {composing ? "× close" : "+ new post"}
        </button>
      </div>

      {composing && (
        <form onSubmit={submit} className="y2k-card p-5 mb-6 space-y-3">
          <input
            className="y2k-input text-xl"
            placeholder="post title…"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />
          <input
            className="y2k-input"
            placeholder="mood (optional) e.g. ☁ rainy ✿"
            value={mood}
            onChange={(e) => setMood(e.target.value)}
          />
          <textarea
            className="y2k-input min-h-[160px] font-[var(--font-body)]"
            placeholder="write whatever you want here…"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <div className="flex gap-2">
            <button type="submit" className="y2k-btn">publish ✿</button>
            <button type="button" className="y2k-btn y2k-btn-ghost" onClick={() => setComposing(false)}>
              cancel
            </button>
          </div>
        </form>
      )}

      {loading && <p className="text-[var(--color-muted-foreground)]">loading…</p>}

      {!loading && posts.length === 0 && (
        <div className="y2k-card p-8 text-center text-[var(--color-muted-foreground)]">
          no posts yet. write your first one ↑
        </div>
      )}

      <div className="space-y-5">
        {posts.map((p) => (
          <article key={p.id} className="y2k-card p-5">
            <header className="flex items-baseline justify-between gap-3 flex-wrap">
              <h2 className="text-3xl text-[var(--color-secondary)] y2k-glow-text">{p.title}</h2>
              <button
                onClick={() => remove(p.id)}
                className="text-xs text-[var(--color-destructive)] hover:underline font-[var(--font-display)]"
              >
                [delete]
              </button>
            </header>
            <div className="mt-1 flex items-center gap-3 text-xs text-[var(--color-muted-foreground)] font-[var(--font-display)]">
              <span>{new Date(p.created_at).toLocaleString()}</span>
              {p.mood && <span className="y2k-tag">{p.mood}</span>}
            </div>
            {p.content && (
              <p className="mt-3 whitespace-pre-wrap leading-relaxed">{p.content}</p>
            )}
          </article>
        ))}
      </div>
    </SiteShell>
  );
}
