import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteShell } from "@/components/SiteShell";
import { call } from "@/lib/call";

export const Route = createFileRoute("/todo")({
  head: () => ({
    meta: [
      { title: "todo — personal.zone" },
      { name: "description", content: "my personal task list" },
    ],
  }),
  component: TodoPage,
});

type Todo = { id: string; text: string; done: boolean; created_at: string };

function TodoPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState("");

  async function load() {
    const { todos } = await call<{ todos: Todo[] }>("listTodos");
    setTodos(todos ?? []);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    await call("createTodo", { text });
    setText("");
    load();
  }
  async function toggle(t: Todo) {
    setTodos((prev) => prev.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)));
    await call("toggleTodo", { id: t.id, done: !t.done });
  }
  async function remove(id: string) {
    await call("deleteTodo", { id });
    load();
  }

  const open = todos.filter((t) => !t.done);
  const done = todos.filter((t) => t.done);

  return (
    <SiteShell>
      <h1 className="text-5xl y2k-glow-text text-[var(--color-primary)] mb-6">~/todo</h1>

      <form onSubmit={add} className="y2k-card p-4 mb-6 flex gap-2">
        <input
          className="y2k-input"
          placeholder="what needs doing?"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="y2k-btn whitespace-nowrap" type="submit">+ add</button>
      </form>

      <section className="y2k-card p-5 mb-6">
        <h2 className="text-2xl text-[var(--color-accent)] mb-3">to do ({open.length})</h2>
        {open.length === 0 ? (
          <p className="text-[var(--color-muted-foreground)]">all clear ✿</p>
        ) : (
          <ul className="space-y-2">
            {open.map((t) => (
              <li key={t.id} className="flex items-center gap-3 group">
                <button
                  onClick={() => toggle(t)}
                  className="w-6 h-6 border-2 border-[var(--color-secondary)] hover:bg-[var(--color-accent)] rounded-sm flex-shrink-0"
                  aria-label="mark done"
                />
                <span className="flex-1">{t.text}</span>
                <button
                  onClick={() => remove(t.id)}
                  className="opacity-0 group-hover:opacity-100 text-xs text-[var(--color-destructive)] font-[var(--font-display)]"
                >
                  [x]
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {done.length > 0 && (
        <section className="y2k-card p-5">
          <h2 className="text-2xl text-[var(--color-muted-foreground)] mb-3">done ({done.length})</h2>
          <ul className="space-y-2">
            {done.map((t) => (
              <li key={t.id} className="flex items-center gap-3 group opacity-60">
                <button
                  onClick={() => toggle(t)}
                  className="w-6 h-6 border-2 border-[var(--color-accent)] bg-[var(--color-accent)] rounded-sm flex-shrink-0 flex items-center justify-center text-xs text-[var(--color-background)]"
                  aria-label="mark not done"
                >✓</button>
                <span className="flex-1 line-through">{t.text}</span>
                <button
                  onClick={() => remove(t.id)}
                  className="opacity-0 group-hover:opacity-100 text-xs text-[var(--color-destructive)] font-[var(--font-display)]"
                >
                  [x]
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </SiteShell>
  );
}
