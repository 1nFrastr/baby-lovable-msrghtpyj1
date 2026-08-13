"use client";

import { useEffect, useState } from "react";

type Todo = {
  id: string;
  text: string;
  done: boolean;
};

const STORAGE_KEY = "baby-lovable-todos";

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

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col gap-6 p-6 sm:p-10">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">Todos</h1>
        <p className="text-sm text-foreground/60">
          A simple list that stays in your browser.
        </p>
      </header>

      <form
        onSubmit={addTodo}
        className="flex items-center gap-2 rounded-2xl border border-foreground/10 bg-foreground/5 p-2 shadow-sm"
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
          className="rounded-xl bg-foreground px-4 py-2 text-sm font-medium text-background transition hover:opacity-90 disabled:opacity-40"
          disabled={!draft.trim()}
        >
          Add
        </button>
      </form>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between text-sm text-foreground/60">
          <span>
            {remaining} {remaining === 1 ? "item" : "items"} left
          </span>
          {doneCount > 0 && (
            <button
              type="button"
              onClick={clearDone}
              className="rounded-md px-2 py-1 text-foreground/60 transition hover:bg-foreground/5 hover:text-foreground"
            >
              Clear completed
            </button>
          )}
        </div>

        {todos.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-foreground/15 p-8 text-center text-sm text-foreground/50">
            Nothing yet. Add your first todo above.
          </div>
        ) : (
          <ul className="flex flex-col gap-1">
            {todos.map((todo) => (
              <li
                key={todo.id}
                className="group flex items-center gap-3 rounded-xl border border-transparent px-3 py-2 transition hover:border-foreground/10 hover:bg-foreground/5"
              >
                <input
                  type="checkbox"
                  checked={todo.done}
                  onChange={() => toggleTodo(todo.id)}
                  aria-label={`Mark "${todo.text}" as ${
                    todo.done ? "active" : "done"
                  }`}
                  className="size-5 cursor-pointer accent-foreground"
                />
                <span
                  className={`flex-1 text-base ${
                    todo.done
                      ? "text-foreground/40 line-through"
                      : "text-foreground"
                  }`}
                >
                  {todo.text}
                </span>
                <button
                  type="button"
                  onClick={() => deleteTodo(todo.id)}
                  aria-label={`Delete "${todo.text}"`}
                  className="rounded-md px-2 py-1 text-sm text-foreground/40 opacity-0 transition group-hover:opacity-100 hover:bg-foreground/10 hover:text-foreground"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
