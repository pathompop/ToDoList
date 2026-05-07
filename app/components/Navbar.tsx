"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import {
  emitAuthStateChanged,
  getIsLoggedInSnapshot,
  getUserSnapshot,
  subscribeAuthState,
} from "@/lib/auth/client-auth";

export default function Navbar() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const isLoggedIn = useSyncExternalStore(subscribeAuthState, getIsLoggedInSnapshot, () => false);
  const user = useSyncExternalStore(subscribeAuthState, getUserSnapshot, () => null);

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("authUser");
    emitAuthStateChanged();
    setMenuOpen(false);
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-700/60 bg-slate-950/90 backdrop-blur">
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-semibold text-cyan-300 hover:text-cyan-200">
          ToDoList
        </Link>

        <div className="flex items-center gap-2">
          <Link href="/" className="rounded-md px-3 py-1.5 text-sm text-slate-200 hover:bg-slate-800">
            Home
          </Link>

          {!isLoggedIn ? (
            <>
              <Link
                href="/register"
                className="rounded-md px-3 py-1.5 text-sm text-slate-200 hover:bg-slate-800"
              >
                Register
              </Link>
              <Link
                href="/login"
                className="rounded-md bg-cyan-500 px-3 py-1.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
              >
                Login
              </Link>
            </>
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-slate-600 bg-slate-800 px-3 py-1.5 text-sm text-slate-100 hover:bg-slate-700"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-cyan-500 font-bold text-slate-950">
                  {(user?.name?.[0] ?? "U").toUpperCase()}
                </span>
                <span>{user?.name ?? "User"}</span>
              </button>

              {menuOpen ? (
                <div className="absolute right-0 mt-2 w-44 rounded-lg border border-slate-700 bg-slate-900 p-2 shadow-xl">
                  <p className="mb-2 px-2 text-xs text-slate-400">{user?.email ?? ""}</p>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full rounded-md px-3 py-2 text-left text-sm text-red-300 hover:bg-slate-800"
                  >
                    Logout
                  </button>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
