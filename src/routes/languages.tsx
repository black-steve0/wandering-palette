import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteShell } from "@/components/SiteShell";
import { call } from "@/lib/call";

export const Route = createFileRoute("/languages")({
  head: () => ({
    meta: [
      { title: "languages — personal.zone" },
      { name: "description", content: "languages i'm learning — words, sentences, books" },
    ],
  }),
  component: LanguagesPage,
});

type Language = { id: string; name: string; flag: string | null; notes: string; created_at: string };
type Entry = { id: string; language_id: string; kind: string; content: string; translation: string; note: string; created_at: string };

const KINDS = ["word", "sentence", "book", "note"] as const;

function LanguagesPage() {
  const [languages, setLanguages] = useState<Language[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);

  const [newName, setNewName] = useState("");
  const [newFlag, setNewFlag] = useState("");

  const [kind, setKind] = useState<(typeof KINDS)[number]>("word");
  const [content, setContent] = useState("");
  const [translation, setTranslation] = useState("");
  const [note, setNote] = useState("");

  async function loadLangs(selectId?: string) {
    const r = await call<{ languages: Language[] }>("listLanguages");
    const list = r.languages ?? [];
    setLanguages(list);
    if (selectId) setActiveId(selectId);
    else if (!activeId && list.length) setActiveId(list[0].id);
  }
  async function loadEntries(id: string) {
    const r = await call<{ entries: Entry[] }>("listEntries", { language_id: id });
    setEntries(r.entries ?? []);
  }
  useEffect(() => { loadLangs(); }, []);
  useEffect(() => { if (activeId) loadEntries(activeId); else setEntries([]); }, [activeId]);

  async function addLanguage(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    const r = await call<{ language: Language }>("createLanguage", {
      name: newName.trim(),
      flag: newFlag.trim() || null,
    });
    setNewName(""); setNewFlag("");
    await loadLangs(r.language.id);
  }

  async function removeLanguage(id: string) {
    if (!confirm("delete this language and all its entries?")) return;
    await call("deleteLanguage", { id });
    if (activeId === id) setActiveId(null);
    await loadLangs();
  }

  async function addEntry(e: React.FormEvent) {
    e.preventDefault();
    if (!activeId || !content.trim()) return;
    await call("createEntry", {
      language_id: activeId,
      kind, content: content.trim(), translation: translation.trim(), note: note.trim(),
    });
    setContent(""); setTranslation(""); setNote("");
    await loadEntries(activeId);
  }

  async function removeEntry(id: string) {
    await call("deleteEntry", { id });
    if (activeId) await loadEntries(activeId);
  }

  const active = languages.find((l) => l.id === activeId) ?? null;
  const grouped: Record<string, Entry[]> = {};
  for (const e of entries) (grouped[e.kind] ??= []).push(e);

  return (
    <SiteShell>
      <h1 className="text-5xl y2k-rainbow-text mb-2">✦ languages</h1>
      <p className="text-sm text-[var(--color-muted-foreground)] font-[var(--font-display)] mb-6">
        every tongue i'm collecting · words, sentences, books, notes
      </p>

      <form onSubmit={addLanguage} className="y2k-card p-4 mb-4 flex flex-wrap gap-2 items-center">
        <input
          className="y2k-input !w-20"
          placeholder="🏳"
          value={newFlag}
          onChange={(e) => setNewFlag(e.target.value)}
          maxLength={4}
        />
        <input
          className="y2k-input flex-1 !w-auto min-w-[180px]"
          placeholder="new language (e.g. japanese)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <button className="y2k-btn" type="submit">＋ add</button>
      </form>

      <div className="flex flex-wrap gap-2 mb-6">
        {languages.length === 0 && (
          <p className="text-sm text-[var(--color-muted-foreground)] font-[var(--font-display)]">
            no languages yet — add one above ↑
          </p>
        )}
        {languages.map((l) => (
          <button
            key={l.id}
            onClick={() => setActiveId(l.id)}
            className={
              "y2k-btn-ghost y2k-btn " +
              (activeId === l.id ? "!text-[var(--color-primary)] !border-[var(--color-primary)] y2k-glow-text" : "")
            }
          >
            {l.flag ? l.flag + " " : ""}{l.name}
          </button>
        ))}
      </div>

      {active && (
        <>
          <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
            <h2 className="text-3xl y2k-glow-text text-[var(--color-secondary)]">
              {active.flag ? active.flag + " " : ""}{active.name}
            </h2>
            <button
              className="y2k-btn-ghost y2k-btn text-xs"
              onClick={() => removeLanguage(active.id)}
            >
              ✗ delete language
            </button>
          </div>

          <form onSubmit={addEntry} className="y2k-card p-4 mb-6 grid gap-2">
            <div className="flex flex-wrap gap-2">
              {KINDS.map((k) => (
                <button
                  type="button"
                  key={k}
                  onClick={() => setKind(k)}
                  className={
                    "y2k-btn-ghost y2k-btn text-xs " +
                    (kind === k ? "!text-[var(--color-primary)] !border-[var(--color-primary)]" : "")
                  }
                >
                  {k}
                </button>
              ))}
            </div>
            <input
              className="y2k-input"
              placeholder={
                kind === "book" ? "book title (and author)" :
                kind === "sentence" ? "a sentence in the language" :
                kind === "note" ? "a grammar/culture note" :
                "a word"
              }
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
            {kind !== "note" && kind !== "book" && (
              <input
                className="y2k-input"
                placeholder="translation / meaning"
                value={translation}
                onChange={(e) => setTranslation(e.target.value)}
              />
            )}
            <input
              className="y2k-input"
              placeholder="extra note (optional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <button className="y2k-btn self-start" type="submit">＋ save entry</button>
          </form>

          {KINDS.map((k) => {
            const list = grouped[k] ?? [];
            if (!list.length) return null;
            return (
              <section key={k} className="mb-6">
                <h3 className="text-xl font-[var(--font-display)] text-[var(--color-accent)] mb-2">
                  ▸ {k}s ({list.length})
                </h3>
                <ul className="grid gap-2">
                  {list.map((e) => (
                    <li key={e.id} className="y2k-card p-3 flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <p className="font-[var(--font-display)] text-lg">{e.content}</p>
                        {e.translation && (
                          <p className="text-sm text-[var(--color-secondary)]">→ {e.translation}</p>
                        )}
                        {e.note && (
                          <p className="text-xs text-[var(--color-muted-foreground)] mt-1">{e.note}</p>
                        )}
                      </div>
                      <button
                        onClick={() => removeEntry(e.id)}
                        className="text-xs text-[var(--color-muted-foreground)] hover:text-[var(--color-primary)]"
                        aria-label="delete entry"
                      >
                        ✗
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}

          {entries.length === 0 && (
            <p className="text-center text-sm text-[var(--color-muted-foreground)] font-[var(--font-display)]">
              no entries yet ✦ add your first word above
            </p>
          )}
        </>
      )}
    </SiteShell>
  );
}
