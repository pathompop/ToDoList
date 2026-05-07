"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState, useSyncExternalStore } from "react";
import { useParams } from "next/navigation";
import { getIsLoggedInSnapshot, subscribeAuthState } from "@/lib/auth/client-auth";

type TaskType = "ONE" | "LOOP";

// Task model for each category page.
type Todo = {
  id: number;
  title: string;
  completed: boolean;
  day: string;
  taskType: TaskType;
  lastResetAt: string;
};

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// Each category has independent localStorage data.
function storageKey(category: string) {
  return `todoTasks:${category}`;
}

function getTodayStamp() {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
}

// Normalize older/partial records so UI always has safe defaults.
function normalizeTodo(todo: Partial<Todo>): Todo {
  return {
    id: Number(todo.id ?? Date.now()),
    title: String(todo.title ?? ""),
    completed: Boolean(todo.completed ?? false),
    day: DAYS.includes(String(todo.day)) ? String(todo.day) : DAYS[0],
    taskType: todo.taskType === "LOOP" ? "LOOP" : "ONE",
    lastResetAt: typeof todo.lastResetAt === "string" ? todo.lastResetAt : getTodayStamp(),
  };
}

// Loop tasks auto-reset once per day.
function applyDailyLoopReset(todos: Todo[]) {
  const today = getTodayStamp();
  return todos.map((todo) => {
    if (todo.taskType !== "LOOP") return todo;
    if (todo.lastResetAt === today) return todo;
    return { ...todo, completed: false, lastResetAt: today };
  });
}

// Read + parse + normalize tasks for the current category.
function loadTodos(category: string): Todo[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(storageKey(category));
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as Partial<Todo>[];
    if (!Array.isArray(parsed)) return [];
    return applyDailyLoopReset(parsed.map(normalizeTodo));
  } catch {
    return [];
  }
}

function saveTodos(category: string, todos: Todo[]) {
  localStorage.setItem(storageKey(category), JSON.stringify(todos));
}

export default function CategoryPage() {
  // Get selected category from dynamic route `/category/[category]`.
  const params = useParams<{ category: string }>();
  const category = useMemo(() => decodeURIComponent(params.category), [params.category]);
  const [text, setText] = useState("");
  const [todos, setTodos] = useState<Todo[]>(() => {
    // Initial load from storage and persist normalized result.
    const next = loadTodos(category);
    saveTodos(category, next);
    return next;
  });
  const [selectedTodoId, setSelectedTodoId] = useState<number | null>(null);
  const isLoggedIn = useSyncExternalStore(subscribeAuthState, getIsLoggedInSnapshot, () => false);

  const addTodo = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    // New tasks start as "Once" by default.
    const nextTodo: Todo = {
      id: Date.now(),
      title: trimmed,
      completed: false,
      day: DAYS[0],
      taskType: "ONE",
      lastResetAt: getTodayStamp(),
    };

    const next = [...todos, nextTodo];
    setTodos(next);
    saveTodos(category, next);
    setText("");
  };

  // Toggle completed status.
  const toggleTodo = (id: number) => {
    const next = todos.map((todo) => (todo.id === id ? { ...todo, completed: !todo.completed } : todo));
    setTodos(next);
    saveTodos(category, next);
  };

  // Remove task and close its option panel if currently open.
  const deleteTodo = (id: number) => {
    const next = todos.filter((todo) => todo.id !== id);
    setTodos(next);
    saveTodos(category, next);
    if (selectedTodoId === id) setSelectedTodoId(null);
  };

  // Update selected day for loop plan.
  const updateTodoDay = (id: number, day: string) => {
    const next = todos.map((todo) => (todo.id === id ? { ...todo, day } : todo));
    setTodos(next);
    saveTodos(category, next);
  };

  // Update schedule type. Switching to LOOP resets completion for new cycle behavior.
  const updateTodoType = (id: number, taskType: TaskType) => {
    const next = todos.map((todo) => {
      if (todo.id !== id) return todo;
      return {
        ...todo,
        taskType,
        completed: taskType === "LOOP" ? false : todo.completed,
        lastResetAt: taskType === "LOOP" ? getTodayStamp() : todo.lastResetAt,
      };
    });
    setTodos(next);
    saveTodos(category, next);
  };

  if (!isLoggedIn) {
    // Auth gate for this page.
    return (
      <main className="min-h-[calc(100vh-64px)] flex items-center justify-center p-6">
        <section className="w-full max-w-md rounded-2xl border border-slate-700/70 bg-slate-900/80 p-6 text-center">
          <h1 className="text-2xl font-bold text-slate-100">Please login first</h1>
          <p className="mt-2 text-slate-400">You need an account to use this category.</p>
          <div className="mt-5 flex justify-center gap-3">
            <Link href="/register" className="rounded-lg border border-slate-600 px-4 py-2 text-slate-200 hover:bg-slate-800">
              Register
            </Link>
            <Link href="/login" className="rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 hover:bg-cyan-400">
              Login
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl p-6">
      <section className="mb-4 rounded-2xl border border-slate-700/70 bg-slate-900/80 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h1 className="text-xl font-bold text-slate-100">{category}</h1>
          <Link href="/" className="text-sm text-cyan-300 hover:text-cyan-200">
            Back to categories
          </Link>
        </div>

        <form onSubmit={addTodo} className="flex gap-2">
          <input
            type="text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Add task"
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100 outline-none focus:border-cyan-400"
          />
          <button type="submit" className="rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 hover:bg-cyan-400">
            Add
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-700/70 bg-slate-900/80 p-4">
        {todos.length === 0 ? (
          <p className="text-slate-400">No tasks yet.</p>
        ) : (
          <ul className="space-y-3">
            {todos.map((todo) => {
              const isOpen = selectedTodoId === todo.id;

              return (
                <li key={todo.id} className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex min-w-0 items-center gap-3 text-slate-100">
                      <input
                        type="checkbox"
                        checked={todo.completed}
                        onChange={() => toggleTodo(todo.id)}
                        className="h-4 w-4"
                      />
                      <button
                        type="button"
                        onClick={() => setSelectedTodoId(isOpen ? null : todo.id)}
                        className={`truncate text-left ${todo.completed ? "line-through text-slate-500" : ""}`}
                      >
                        {todo.title}
                      </button>
                    </label>

                    <div className="flex items-center gap-2">
                      {todo.taskType === "LOOP" ? (
                        <span className="rounded-md border border-slate-600 px-2 py-1 text-xs text-slate-300">
                          {todo.day}
                        </span>
                      ) : null}
                      {todo.taskType === "LOOP" ? (
                        <span className="rounded-md bg-red-500/20 px-2 py-1 text-xs text-red-300">Loop</span>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => deleteTodo(todo.id)}
                        className="rounded-md px-2 py-1 text-red-300 hover:bg-slate-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  {isOpen ? (
                    // Expandable settings section for each task.
                    <div className="mt-3 grid gap-3 rounded-lg border border-slate-700 bg-slate-900/60 p-3">
                      <div className="grid gap-2 text-sm text-slate-300">
                        <span>Task type</span>
                        <div className="inline-flex w-fit rounded-lg border border-slate-700 bg-slate-800 p-1">
                          <button
                            type="button"
                            onClick={() => updateTodoType(todo.id, "ONE")}
                            className={`rounded-md px-3 py-1.5 text-sm transition ${
                              todo.taskType === "ONE"
                                ? "bg-cyan-500 text-slate-950"
                                : "text-slate-300 hover:bg-slate-700"
                            }`}
                          >
                            Once
                          </button>
                          <button
                            type="button"
                            onClick={() => updateTodoType(todo.id, "LOOP")}
                            className={`rounded-md px-3 py-1.5 text-sm transition ${
                              todo.taskType === "LOOP"
                                ? "bg-red-500 text-white"
                                : "text-slate-300 hover:bg-slate-700"
                            }`}
                          >
                            Daily/Weekly
                          </button>
                        </div>
                      </div>

                      {todo.taskType === "LOOP" ? (
                        <label className="grid gap-1 text-sm text-slate-300">
                          Select day
                          <select
                            value={todo.day}
                            onChange={(event) => updateTodoDay(todo.id, event.target.value)}
                            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100 outline-none focus:border-cyan-400"
                          >
                            {DAYS.map((day) => (
                              <option key={day} value={day}>
                                {day}
                              </option>
                            ))}
                          </select>
                        </label>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
