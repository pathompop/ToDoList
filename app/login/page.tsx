"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { emitAuthStateChanged } from "@/lib/auth/client-auth";

type LoginResponse = {
  error?: string;
  details?: Record<string, string[] | undefined>;
  user?: {
    id: number;
    name: string;
    email: string;
  };
};

export default function LoginPage() {
  const router = useRouter();
  // Prefilled test credentials for quick local testing.
  const [email, setEmail] = useState("john001@gmail.com");
  const [password, setPassword] = useState("123456789");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    // Prevent full page reload from form submit.
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setLoading(true);

    try {
      // Send credentials to API route.
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = (await response.json()) as LoginResponse;

      if (!response.ok) {
        // Show first field validation message when available.
        const firstValidationError = data.details
          ? Object.values(data.details).find((messages) => messages && messages.length)?.[0]
          : undefined;

        setErrorMessage(firstValidationError ?? data.error ?? "Login failed");
        return;
      }

      // Store a lightweight client-side login state.
      localStorage.setItem("isLoggedIn", "true");
      if (data.user) {
        // Keep minimal user info for navbar display.
        localStorage.setItem("authUser", JSON.stringify(data.user));
      }
      // Notify other components (navbar/home) to refresh auth state immediately.
      emitAuthStateChanged();
      setSuccessMessage("Login success");
      // Redirect to home after successful login.
      router.push("/");
    } catch {
      setErrorMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0b1220] text-slate-100 flex items-center justify-center p-6">
      <section className="w-full max-w-md rounded-2xl border border-slate-700/70 bg-slate-900/80 shadow-2xl p-6">
        <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
        <p className="text-slate-400 mb-6">Login to continue to your dashboard.</p>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <label htmlFor="email" className="text-sm text-slate-300">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={loading}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 outline-none focus:border-cyan-400"
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="password" className="text-sm text-slate-300">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={loading}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 outline-none focus:border-cyan-400"
            />
          </div>

          {errorMessage ? (
            <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {errorMessage}
            </p>
          ) : null}
          {successMessage ? (
            <p className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">
              {successMessage}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="mt-5 text-sm text-slate-400">
          New here?{" "}
          <Link href="/register" className="text-cyan-300 hover:text-cyan-200">
            Create an account
          </Link>
        </p>
      </section>
    </main>
  );
}
