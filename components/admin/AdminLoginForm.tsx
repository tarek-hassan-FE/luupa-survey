"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type AdminLoginFormProps = {
  configured: boolean;
};

export function AdminLoginForm({ configured }: AdminLoginFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(body.error ?? "Could not sign in.");
        return;
      }
      setPassword("");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  if (!configured) {
    return (
      <div className="glass-panel max-w-md rounded-pebble-lg p-8 text-center">
        <p className="text-sm font-semibold text-luupa-text">
          Admin sign-in is not configured. Set{" "}
          <code className="rounded bg-white/60 px-1.5 py-0.5 text-xs">ADMIN_PASSWORD</code> and{" "}
          <code className="rounded bg-white/60 px-1.5 py-0.5 text-xs">ADMIN_SESSION_SECRET</code> in{" "}
          <code className="rounded bg-white/60 px-1.5 py-0.5 text-xs">.env.local</code>, then restart
          the dev server.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="glass-panel w-full max-w-md rounded-pebble-lg p-8 shadow-pebble"
    >
      <h1 className="mb-1 text-xl font-extrabold text-luupa-text">Survey admin</h1>
      <p className="mb-6 text-sm font-medium text-luupa-text/75">Sign in to view response charts.</p>
      <label className="mb-2 block text-sm font-bold text-luupa-text" htmlFor="admin-password">
        Password
      </label>
      <input
        id="admin-password"
        name="password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="focus-ring-accent mb-4 w-full rounded-pebble border-2 border-luupa-accent/40 bg-white/70 px-4 py-3 text-base font-semibold text-luupa-text placeholder:text-luupa-text/40"
        placeholder="••••••••"
        disabled={pending}
        required
      />
      {error ? (
        <p className="mb-4 text-sm font-semibold text-red-600" role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="focus-ring-accent w-full rounded-pebble-lg border-2 border-luupa-accent bg-luupa-accent py-3 text-base font-extrabold text-white shadow-pebble transition hover:bg-luupa-accent/90 disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
