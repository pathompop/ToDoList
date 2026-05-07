"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { getIsLoggedInSnapshot, subscribeAuthState } from "@/lib/auth/client-auth";

const defaultCategories = ["งานวันเกิด", "วันสำคัญ", "สิ่งที่ทำประจำ", "งาน"];
const CATEGORY_STORAGE_KEY = "todoCategories";

function loadCategories() {
  if (typeof window === "undefined") return defaultCategories;

  const raw = localStorage.getItem(CATEGORY_STORAGE_KEY);
  if (!raw) return defaultCategories;

  try {
    const parsed = JSON.parse(raw) as string[];
    if (!Array.isArray(parsed) || parsed.length === 0) return defaultCategories;
    return parsed;
  } catch {
    return defaultCategories;
  }
}

function saveCategories(categories: string[]) {
  localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(categories));
}

export default function Home() {
  const [categories, setCategories] = useState<string[]>(loadCategories);
  const [customCategory, setCustomCategory] = useState("");
  const isLoggedIn = useSyncExternalStore(subscribeAuthState, getIsLoggedInSnapshot, () => false);

  const categorySet = useMemo(() => new Set(categories), [categories]);

  const addCustomCategory = () => {
    const newCategory = customCategory.trim();
    if (!newCategory || categorySet.has(newCategory)) return;

    const next = [...categories, newCategory];
    setCategories(next);
    saveCategories(next);
    setCustomCategory("");
  };

  if (!isLoggedIn) {
    return (
      <main className="min-h-[calc(100vh-64px)] flex items-center justify-center p-6">
        <section className="w-full max-w-md rounded-2xl border border-slate-700/70 bg-slate-900/80 p-6 text-center">
          <h1 className="text-2xl font-bold text-slate-100">Please login first</h1>
          <p className="mt-2 text-slate-400">You need an account to use the ToDo page.</p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              href="/register"
              className="rounded-lg border border-slate-600 px-4 py-2 text-slate-200 hover:bg-slate-800"
            >
              Register
            </Link>
            <Link
              href="/login"
              className="rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 hover:bg-cyan-400"
            >
              Login
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <section className="rounded-2xl border border-slate-700/70 bg-slate-900/80 p-4">
        <h2 className="mb-4 text-lg font-semibold text-slate-100">Categories</h2>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {categories.map((category) => {
            const isCustom = !defaultCategories.includes(category);
            return (
              <Link
                key={category}
                href={`/category/${encodeURIComponent(category)}`}
                className={`rounded-2xl border p-4 text-center text-base font-semibold transition ${
                  isCustom
                    ? "border-red-700 bg-red-950/40 text-red-200 hover:bg-red-900/50"
                    : "border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700"
                }`}
              >
                {category}
              </Link>
            );
          })}
        </div>

        <div className="mt-4 flex gap-2">
          <input
            type="text"
            value={customCategory}
            onChange={(event) => setCustomCategory(event.target.value)}
            placeholder="Add your own category"
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100 outline-none focus:border-red-400"
          />
          <button
            type="button"
            onClick={addCustomCategory}
            className="rounded-lg bg-red-500 px-4 py-2 font-semibold text-white hover:bg-red-400"
          >
            +
          </button>
        </div>
      </section>
    </main>
  );
}
