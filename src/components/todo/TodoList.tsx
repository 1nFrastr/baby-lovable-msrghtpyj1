"use client";

import { useEffect, useMemo, useState } from "react";

type Todo = {
  id: string;
  text: string;
  done: boolean;
};

type Accent = {
  bg: string;
  border: string;
  check: string;
  chip: string;
};

const ACCENTS: Accent[] = [
  {
    bg: "bg-rose-100 dark:bg-rose-500/15",
    border: "border-rose-200 dark:border-rose-500/30",
    check: "accent-rose-500",
    chip: "bg-rose-500",
  },
  {
    bg: "bg-amber-100 dark:bg-amber-500/15",
    border: "border-amber-200 dark:border-amber-500/30",
    check: "accent-amber-500",
    chip: "bg-amber-500",
  },
  {
    bg: "bg-emerald-100 dark:bg-emerald-500/15",
    border: "border-emerald-200 dark:border-emerald-500/30",
    check: "accent-emerald-500",
    chip: "bg-emerald-500",
  },
  {
    bg: "bg-sky-100 dark:bg-sky-500/15",
    border: "border-sky-200 dark:border-sky-500/30",
    check: "accent-sky-500",
    chip: "bg-sky-500",
  },
  {
    bg: "bg-violet-100 dark:bg-violet-500/15",
    border: "border-violet-200 dark:border-violet-500/30",
    check: "accent-violet-500",
    chip: "bg-violet-500",
  },
  {
    bg: "bg-fuchsia-100 dark:bg-fuchsia-500/15",
    border: "border-fuchsia-200 dark:border-fuchsia-500/30",
    check: "accent-fuchsia-500",
    chip: "bg-fuchsia-500",
  },
];

const STORAGE_KEY = "baby-lovable-todos-v2";

function loadTodos(): Todo[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (t): t is Todo =>
        t &&
        typeof t.id === "string" &&
        typeof t.text === "string" &&
        typeof t.done === "boolean",
    );
  } catch {
    return [];
  }
}

function makeId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function pickAccent(text: string): Accent {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return ACCENTS[hash % ACCENTS.length];
}

export default function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [draft, setDraft] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setTodos(loadTodos());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos, hydrated]);

  function addTodo(e: React.FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setTodos((prev) => [...prev, { id: makeId(), text, done: false }]);
    setDraft("");
  }

  function toggleTodo(id: string) {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    );
  }

  function deleteTodo(id: string) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  function clearDone() {
    setTodos((prev) => prev.filter((t) => !t.done));
  }

  const remaining = todos.filter((t) => !t.done).length;
  const doneCount = todos.length - remaining;
  const canAdd = draft.trim().length > 0;

  const sortedTodos = useMemo(
    () => [...todos].sort((a, b) => Number(a.done) - Number(b.done)),
    [todos],
  );

  return (
    <main className="relative min-h-screen w-full overflow-hidden">
      {/* colorful gradient background */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(60% 50% at 15% 10%, rgba(244,114,182,0.35), transparent 60%), radial-gradient(50% 50% at 85% 0%, rgba(96,165,250,0.35), transparent 60%), radial-gradient(60% 60% at 80% 90%, rgba(52,211,153,0.30), transparent 60%), radial-gradient(60% 60% at 10% 95%, rgba(251,191,36,0.30), transparent 60%)",
        }}
      />

      <div className="mx-auto flex w-full max-w-xl flex-col gap-6 p-6 sm:p-10">
        <header className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-3xl">🌈</span>
            <h1 className="bg-gradient-to-r from-rose-500 via-amber-500 via-emerald-500 via-sky-500 to-violet-500 bg-clip-text text-3xl font-bold tracking-tight text-transparent">
              Colorful Todos
            </h1>
          </div>
          <p className="text-sm text-foreground/70">
            A simple list that stays in your browser.
          </p>
        </header>

        <form
          onSubmit={addTodo}
          className="flex items-center gap-2 rounded-2xl border border-foreground/10 bg-white/70 p-2 shadow-lg shadow-rose-500/5 backdrop-blur dark:bg-foreground/5"
        >
          <input
            aria-label="New todo"
            placeholder="What needs to be done?"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="flex-1 bg-transparent px-3 py-2 text-base outline-none placeholder:text-foreground/40"
          />
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-rose-500 via-amber-500 to-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-rose-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 disabled:saturate-50"
            disabled={!canAdd}
          >
            Add
          </button>
        </form>

        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between text-sm text-foreground/70">
            <span>
              {remaining} {remaining === 1 ? "item" : "items"} left
            </span>
            {doneCount > 0 && (
              <button
                type="button"
                onClick={clearDone}
                className="rounded-md px-2 py-1 transition hover:bg-foreground/5 hover:text-foreground"
              >
                Clear completed
              </button>
            )}
          </div>

          {sortedTodos.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-foreground/15 bg-white/40 p-8 text-center text-sm text-foreground/60 backdrop-blur dark:bg-foreground/5">
              Nothing yet. Add your first todo above ✨
            </div>
          ) : (
            <ul className="flex flex-col gap-2">
              {sortedTodos.map((todo) => {
                const accent = pickAccent(todo.text);
                return (
                  <li
                    key={todo.id}
                    className={`group flex items-center gap-3 rounded-2xl border ${accent.border} ${accent.bg} px-3 py-2.5 shadow-sm backdrop-blur transition hover:shadow-md`}
                  >
                    <span
                      aria-hidden
                      className={`size-2.5 shrink-0 rounded-full ${accent.chip} shadow`}
                    />
                    <input
                      type="checkbox"
                      checked={todo.done}
                      onChange={() => toggleTodo(todo.id)}
                      aria-label={`Mark "${todo.text}" as ${
                        todo.done ? "active" : "done"
                      }`}
                      className={`size-5 cursor-pointer ${accent.check}`}
                    />
                    <span
                      className={`flex-1 text-base ${
                        todo.done
                          ? "text-foreground/45 line-through"
                          : "text-foreground"
                      }`}
                    >
                      {todo.text}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteTodo(todo.id)}
                      aria-label={`Delete "${todo.text}"`}
                      className="rounded-md px-2 py-1 text-sm text-foreground/50 opacity-0 transition group-hover:opacity-100 hover:bg-white/60 hover:text-rose-500 dark:hover:bg-foreground/10"
                    >
                      Delete
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <footer className="pt-2 text-center text-xs text-foreground/50">
          Saved locally in your browser
        </footer>
      </div>
    </main>
  );
}
